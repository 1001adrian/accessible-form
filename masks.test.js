const test = require("node:test");
const assert = require("node:assert");
const { BrazilianPhoneNumberFormatter } = require("./masks.js");

test("phone mask formats partial input progressively", () => {
  assert.strictEqual(BrazilianPhoneNumberFormatter.format(""), "");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("1"), "(1");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("11"), "(11");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("119"), "(11) 9");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("1198765"), "(11) 9876-5");
});

test("phone mask formats mobile and landline numbers", () => {
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("11987654321"), "(11) 98765-4321");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("1134567890"), "(11) 3456-7890");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("(11) 98765-4321"), "(11) 98765-4321");
});

test("phone mask accepts a pasted number with country code", () => {
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("+55 11 98765-4321"), "(11) 98765-4321");
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("551134567890"), "(11) 3456-7890");
});

test("phone mask ignores extra digits beyond a complete number", () => {
  assert.strictEqual(BrazilianPhoneNumberFormatter.format("11987654321999"), "(11) 98765-4321");
});

test("caret position follows the digits already typed", () => {
  assert.strictEqual(BrazilianPhoneNumberFormatter.countDigitsBefore("(11) 98765", 6), 3);
  assert.strictEqual(BrazilianPhoneNumberFormatter.caretPositionAfterDigits("(11) 98765-4321", 3), 6);
  assert.strictEqual(BrazilianPhoneNumberFormatter.caretPositionAfterDigits("(11) 98765-4321", 0), 1);
  assert.strictEqual(BrazilianPhoneNumberFormatter.caretPositionAfterDigits("(11) 98765-4321", 11), 15);
});
