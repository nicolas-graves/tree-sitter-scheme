# Guix Scheme Reader Syntax

## Scope and sources

GNU Guix code is read by GNU Guile with the reader extensions that
`(guix gexp)` installs. This document specifies only those extensions. All
other productions, notation, and reader defaults are inherited unchanged from
[Guile Scheme Reader Syntax](guile-scheme-syntax.md).

Source: [G-Expressions][gexps] in the GNU Guix Reference Manual.

## Default syntax

### G-expression abbreviations

Reconstructed from [G-Expressions][gexps]. These extend the Guile
`<abbrev prefix>` production, so intertoken space may precede the datum.

```text
<abbrev prefix> --> <guile abbrev prefix> | #~ | #$ | #$@ | #+ | #+@
```

| Prefix | Reads as |
| --- | --- |
| `#~datum` | `(gexp datum)` |
| `#$datum` | `(ungexp datum)` |
| `#$@datum` | `(ungexp-splicing datum)` |
| `#+datum` | `(ungexp-native datum)` |
| `#+@datum` | `(ungexp-native-splicing datum)` |

An output is part of the symbol: `#$coreutils:debug` abbreviates one symbol,
which the `gexp` macro interprets.

## Optional syntax

None beyond the Guile dialect's.

[gexps]: https://guix.gnu.org/manual/en/html_node/G_002dExpressions.html
