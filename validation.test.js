const test = require("node:test");
const assert = require("node:assert");
const { validateApplication } = require("./validation.js");

test("valid application has no errors", () => {
  const errors = validateApplication({
    name: "Ana Silva", email: "ana@example.com",
    service: "certificate", message: "I need a certificate please." });
  assert.deepStrictEqual(errors, {});
});
test("invalid fields are reported", () => {
  const errors = validateApplication({ name: "", email: "nope", service: "", message: "hi" });
  assert.deepStrictEqual(Object.keys(errors).sort(), ["email", "message", "name", "service"]);
});
