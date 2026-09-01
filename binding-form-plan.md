The right first step is a curated, module-qualified binding-form catalog—not a global list of macro names. The same spelling can be imported, renamed, hidden, or locally shadowed, so a description only applies after resolving the form’s operator to its defining module.

## Proposed plan

### Coverage notation

The Scheme, Guile, and Guix grammars already parse all of the forms below as
ordinary lists.  In the tables, “seen” has the stronger meaning that the
current semantic extractor emits a binding for the form rather than merely
parsing its syntax.

- **CodeGraph now** describes `tree-sitter-scheme`'s current CodeGraph plugin.
- **Ares now** describes `guile-ares-lsp`'s current direct-definition indexer.
- **Description** is the tickable implementation status of the planned,
  module-qualified binding-form description.
- `[x]` means covered today; `[ ]` means not yet covered.  Partial forms are
  split into separate rows instead of receiving an ambiguous checkbox.

### 1. Define a binding-form description model

Add a syntax description with:

```scheme
((module . (srfi srfi-9))
 (name . define-record-type)
 (bindings . <extractor>)
 (scope . top-level))
```

Each extracted binding records:

```scheme
((name . "package")
 (kind . macro)
 (origin . generated)
 (form . ((module . (guix records))
          (name . define-record-type*)))
 (range . ...)
 (selectionRange . ...))
```

Descriptions should support:

- Fixed argument positions.
- A name inside a constructor specification, such as `(make-foo field ...)`.
- Repeated field specifications.
- Optional arguments.
- Computed names when a macro explicitly derives identifiers.
- Binding kind: function, variable, macro, type, predicate, accessor, setter.
- Public/private status separately from how the binding was generated.

Use Scheme extractor procedures initially. A compact declarative DSL can be introduced later if several extractors share enough structure.

### 2. Resolve the operator before applying a description

For a form such as:

```scheme
(define-record-type ...)
```

resolve its head using the document module interface:

- Direct `#:use-module`.
- `#:select`, including aliases.
- `#:hide`.
- `#:prefix`.
- Module `#:replace`.
- Local top-level shadowing.
- Guile’s implicit/core syntax environment.

Only apply the SRFI-9 description when the operator resolves to:

```scheme
((module . (srfi srfi-9))
 (name . define-record-type))
```

This prevents a project-defined macro with the same spelling from receiving SRFI-9 semantics.

Unknown or ambiguously resolved macros remain ordinary calls. The index must never guess that a macro introduces bindings.

### 3. Establish the initial Guile catalog

The first core catalog should cover high-value, stable forms.

| Origin | Form | CodeGraph now | Ares now | Description | Introduced bindings |
|---|---|:---:|:---:|:---:|---|
| Guile core | `define`, `define*` | [x] | [x] | [ ] | variable/procedure name |
| Guile module syntax | `define-public` | [x] | [x] | [ ] | name plus public visibility |
| Guile module syntax | `define*-public` | [ ] | [x] | [ ] | procedure name plus public visibility |
| Guile core | `define-syntax`, `define-syntax-rule` | [ ] | [x] | [ ] | macro name |
| Guile core | `define-syntax-parameter` | [ ] | [ ] | [ ] | syntax-parameter name |
| Guile core | `define-inlinable`, `define-once` | [ ] | [ ] | [ ] | procedure or variable name |
| Multiple values facility | `define-values` | [ ] | [ ] | [ ] | every identifier in the binding list |
| `(srfi srfi-9)` | `define-record-type` | [ ] | [ ] | [ ] | type, constructor, predicate, accessors, modifiers |
| `(srfi srfi-9 gnu)` | `define-immutable-record-type` | [ ] | [ ] | [ ] | type, constructor, predicate, accessors |
| `(srfi srfi-35)` | `define-condition-type` | [ ] | [ ] | [ ] | condition type, predicate, field accessors |
| `(oop goops)` | `define-class` | [ ] | [ ] | [ ] | class and explicitly named slot accessors |
| `(oop goops)` | `define-generic`, `define-accessor` | [ ] | [ ] | [ ] | generic/accessor name |
| `(oop goops)` | `define-method` | [x] | [ ] | [ ] | method's generic name |
| `(oop goops)` | `define-method*` | [ ] | [ ] | [ ] | method's generic name |
| `(system foreign)` | `define-wrapped-pointer-type` | [ ] | [ ] | [ ] | type and explicitly supplied conversion/predicate bindings |
| `(system foreign-object)` | `define-foreign-object-type` | [ ] | [ ] | [ ] | type, constructor, predicate, and declared accessors |

Before implementation, verify the canonical owning module of every “Guile core” form through Guile reflection. Some are available by default but are implemented or re-exported from another module.

For record forms, index only source-addressable names. Do not expose hygienic temporaries or implementation identifiers synthesized solely inside expansion.

### 4. Establish the initial Guix catalog

Keep Guix knowledge out of the core syntax catalog, exposed through the existing Guix extension/package boundary.

First tier:

| Origin | Form | CodeGraph now | Ares now | Description | Introduced bindings |
|---|---|:---:|:---:|:---:|---|
| `(guix records)` | `define-record-type*` | [ ] | [ ] | [ ] | type syntax, syntactic constructor, procedural constructor, predicate, optional `this` syntax parameter, accessors |
| `(guix packages)` | `define-public*` | [ ] | [ ] | [ ] | public variable/package name |
| `(guix packages)` | `define-deprecated-package` | [ ] | [ ] | [ ] | deprecated package binding |
| `(guix deprecation)` | `define-deprecated`, public/alias variants | [ ] | [ ] | [ ] | wrapper or alias binding with visibility |
| `(guix gexp)` | `define-gexp-compiler` | [ ] | [ ] | [ ] | compiler binding named in the form |
| `(guix monads)` | `define-monad`, `define-template`, `define-lift` | [ ] | [ ] | [ ] | explicitly introduced monad/template/lift bindings |
| `(gnu services configuration)` | `define-configuration` and its variant | [ ] | [ ] | [ ] | configuration constructor/type, predicate, accessors, serializers explicitly implied by its syntax |
| `(gnu services configuration)` | `define-enumerated-field-type` | [ ] | [ ] | [ ] | generated field type support bindings |
| `(guix build syscalls)` | `define-c-struct` | [ ] | [ ] | [ ] | explicitly declared struct accessors and support bindings |

Treat repository-local helpers such as `define-public-lua-variant` or `define-stb-header-package` as a later tier. They matter inside Guix, but they are numerous and less reusable than the public infrastructure macros above.

For `define-record-type*`, the `package` example should produce source-backed entries for at least:

- `<package>`
- `package`
- `make-package`
- `package?`
- `this-package`
- Every written accessor such as `package-name`
- No hidden ABI-cookie or RTD implementation names

### 5. Add a discovery and coverage report

Curated descriptions are necessary because arbitrary transformer code cannot be inferred safely. However, Guile can help discover candidates.

Add a development-only audit that:

1. Resolves a configured set of modules.
2. Enumerates their public interfaces.
3. Identifies exported syntax transformers.
4. Locates their source definitions when available.
5. Compares them with registered descriptions.
6. Reports:

```text
covered binding form
known non-binding macro
unclassified exported macro
description no longer exported
```

Maintain separate module sets for:

- Guile core and selected standard modules/SRFIs.
- Guix public infrastructure modules.
- Optional complete Guix audit, which will be noisy but useful for prioritization.

The audit discovers macros; it must not automatically invent binding semantics.

### 6. Integrate descriptions into indexing

Refactor symbol extraction so direct definitions and described binding forms produce the same normalized symbol records.

Extend indexed symbols with:

- Defining module.
- Binding kind.
- Direct/generated origin.
- Originating form identity.
- Visibility.
- Selection range pointing at the identifier inside the macro invocation.

Bump the SQLite schema/query version so stale caches rebuild automatically.

Use the generated entries in:

- Workspace symbols.
- Definition lookup.
- References and rename identity.
- Call hierarchy only when a generated binding has a meaningful callable body; otherwise omit it.

Module-aware definition lookup must resolve the consumer’s binding identity before selecting among same-named symbols.

### 7. Tests and acceptance criteria

Test descriptor extraction independently with table-driven source snippets.

Required cases:

- SRFI-9 record type with constructor, predicate, getters, and setters.
- Immutable SRFI-9 record.
- SRFI-35 condition type.
- Guix `define-record-type*` with and without the optional `this` identifier.
- Guix record fields using `default`, `thunked`, `delayed`, `innate`, and `sanitize`.
- Imported descriptions through `#:select`, alias, prefix, and hide.
- A locally shadowed `define-record-type` does not activate the SRFI description.
- An unresolved macro produces no speculative definitions.
- Generated bindings survive index persistence and cache reload.
- Rename treats generated and direct same-named bindings as distinct module identities.

Primary regression:

- Querying `package` from a Guix package module resolves to the `package` identifier in `(guix records)`’s `define-record-type*` invocation in `guix/packages.scm`.
- It never resolves to the private `package` procedure in `guix/build/cargo-build-system.scm`.
- If the Guix binding description is unavailable, lookup falls back safely instead of selecting an unrelated indexed definition.

This gives us a controlled path from “we know several important macros” to broader syntax intelligence, while keeping every inferred binding explainable and source-addressable.
