const test = require("node:test");
const assert = require("node:assert");
const { Application } = require("./validation.js");

class ErrorRecorder {
  #messagesByField;

  constructor() {
    this.#messagesByField = {};
  }

  presentError(fieldName, message) {
    const messagesByField = this.#messagesByField;
    messagesByField[fieldName] = message;
  }

  assertMatches(expectedMessages) {
    const messagesByField = this.#messagesByField;
    assert.deepStrictEqual(messagesByField, expectedMessages);
  }
}

function recordErrors(values) {
  const application = Application.fromSubmittedValues(values);
  const errors = application.validate();
  const recorder = new ErrorRecorder();
  errors.presentUsing(recorder);
  return recorder;
}

test("valid application has no errors", () => {
  const recorder = recordErrors({
    name: "Ana Silva",
    email: "ana@example.com",
    service: "certificate",
    message: "I need a certificate please."
  });
  recorder.assertMatches({});
});

test("invalid fields are reported with their messages", () => {
  const recorder = recordErrors({
    name: "",
    email: "nope",
    service: "",
    message: "hi"
  });
  recorder.assertMatches({
    name: "Enter your full name.",
    email: "Enter a valid email address.",
    service: "Choose a service.",
    message: "Describe your request in at least 10 characters."
  });
});

test("values below the minimum lengths are reported after trimming", () => {
  const recorder = recordErrors({
    name: " Al ",
    email: "ana@example.com",
    service: "support",
    message: "  too short  "
  });
  recorder.assertMatches({
    name: "Enter your full name.",
    message: "Describe your request in at least 10 characters."
  });
});
