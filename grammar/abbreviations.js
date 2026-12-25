const abbrev = {
  quote: (intertoken, datum) =>
    seq(
      "'",
      repeat(intertoken),
      datum),
  quasiquote: (intertoken, datum) =>
    seq(
      "`",
      repeat(intertoken),
      datum),
  unquote: (intertoken, datum) =>
    seq(
      ",",
      repeat(intertoken),
      datum),
  unquoteSplicing: (intertoken, datum) =>
    seq(
      ",@",
      repeat(intertoken),
      datum),
  syntax: (intertoken, datum) =>
    seq(
      "#'",
      repeat(intertoken),
      datum),
  quasisyntax: (intertoken, datum) =>
    seq(
      "#`",
      repeat(intertoken),
      datum),
  unsyntax: (intertoken, datum) =>
    seq(
      "#,",
      repeat(intertoken),
      datum),
  unsyntaxSplicing: (intertoken, datum) =>
    seq(
      "#,@",
      repeat(intertoken),
      datum),
  // Guix G-expressions, registered by (guix gexp).
  gexp: (intertoken, datum) =>
    seq(
      "#~",
      repeat(intertoken),
      datum),
  ungexp: (intertoken, datum) =>
    seq(
      "#$",
      repeat(intertoken),
      datum),
  ungexpSplicing: (intertoken, datum) =>
    seq(
      "#$@",
      repeat(intertoken),
      datum),
  ungexpNative: (intertoken, datum) =>
    seq(
      "#+",
      repeat(intertoken),
      datum),
  ungexpNativeSplicing: (intertoken, datum) =>
    seq(
      "#+@",
      repeat(intertoken),
      datum),
};

module.exports = { abbrev };
