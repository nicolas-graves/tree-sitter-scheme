const {
  syntax,
} = require("../../grammar/index");
const guile = require("../guile/grammar");

// GNU Guix reader syntax from docs/guix-scheme-syntax.md: the Guile dialect
// plus the G-expression abbreviations that (guix gexp) registers with
// read-hash-extend. Everything else, including limits, is the Guile dialect's.
//
// The language is named `guix`, not `scheme`, so an editor can load it next
// to another Scheme parser.

module.exports = grammar(guile, {
  name: "guix",

  rules: {
    _datum: ($, previous) => choice(
      previous,
      $.gexp,
      $.ungexp,
      $.ungexp_splicing,
      $.ungexp_native,
      $.ungexp_native_splicing,
    ),

    gexp: $ => syntax.abbrev.gexp($._intertoken, $._datum),
    ungexp: $ => syntax.abbrev.ungexp($._intertoken, $._datum),
    ungexp_splicing: $ => syntax.abbrev.ungexpSplicing($._intertoken, $._datum),
    ungexp_native: $ => syntax.abbrev.ungexpNative($._intertoken, $._datum),
    ungexp_native_splicing: $ => syntax.abbrev.ungexpNativeSplicing($._intertoken, $._datum),
  },
});
