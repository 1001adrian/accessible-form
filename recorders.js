const assert = require("node:assert");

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

function recordErrorsFrom(errors) {
  const recorder = new ErrorRecorder();
  errors.presentUsing(recorder);
  return recorder;
}

function validValues() {
  return {
    name: "Ana Silva",
    "birth-date": "1990-05-20",
    email: "ana@exemplo.com.br",
    phone: "(11) 98765-4321",
    password: "SenhaForte#2026",
    "password-confirmation": "SenhaForte#2026",
    service: "certificate",
    message: "Preciso de uma certidão atualizada."
  };
}

module.exports = { ErrorRecorder, recordErrorsFrom, validValues };
