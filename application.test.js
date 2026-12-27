const test = require("node:test");
const assert = require("node:assert");
const { FixedClock, SequentialIdentityGenerator, ServiceRequestFactory, SubmitServiceRequest } = require("./application.js");
const { InMemoryServiceRequestRepository } = require("./infrastructure.js");
const { recordErrorsFrom, validValues } = require("./recorders.js");

class SubmissionRecorder {
  #outcome;

  constructor() {
    this.#outcome = null;
  }

  presentSuccess(protocol, wasAlreadySubmitted) {
    this.#outcome = { protocol: protocol, wasAlreadySubmitted: wasAlreadySubmitted };
  }

  presentErrors(errors) {
    this.#outcome = { errors: errors };
  }

  assertSuccess(expectedProtocol, expectedWasAlreadySubmitted) {
    const outcome = this.#outcome;
    assert.deepStrictEqual(outcome, { protocol: expectedProtocol, wasAlreadySubmitted: expectedWasAlreadySubmitted });
  }

  assertErrors(expectedMessages) {
    const outcome = this.#outcome;
    recordErrorsFrom(outcome.errors).assertMatches(expectedMessages);
  }
}

class CountRecorder {
  #count;

  constructor() {
    this.#count = -1;
  }

  receiveCount(count) {
    this.#count = count;
  }

  assertCount(expectedCount) {
    assert.strictEqual(this.#count, expectedCount);
  }
}

function buildService() {
  const repository = new InMemoryServiceRequestRepository();
  const clock = new FixedClock(new Date(2026, 11, 27));
  const factory = new ServiceRequestFactory(clock, new SequentialIdentityGenerator());
  const service = new SubmitServiceRequest(repository, factory);
  return { repository: repository, service: service };
}

function submitAndRecord(service, values, token) {
  const result = service.submit(values, token);
  const recorder = new SubmissionRecorder();
  result.presentTo(recorder);
  return recorder;
}

test("valid submission is stored and returns a protocol", () => {
  const built = buildService();
  submitAndRecord(built.service, validValues(), "token-1").assertSuccess("SOL-0001", false);
  const countRecorder = new CountRecorder();
  built.repository.reportCountTo(countRecorder);
  countRecorder.assertCount(1);
});

test("invalid submission reports every field in portuguese and stores nothing", () => {
  const built = buildService();
  const values = { name: "", "birth-date": "", email: "nope", phone: "123", password: "", "password-confirmation": "", service: "", message: "oi" };
  submitAndRecord(built.service, values, "token-1").assertErrors({
    name: "Informe seu nome completo, com nome e sobrenome.",
    "birth-date": "Informe sua data de nascimento.",
    email: "Informe um e-mail válido, como nome@exemplo.com.br.",
    phone: "Informe um telefone brasileiro válido com DDD, como (11) 98765-4321.",
    password: "Crie uma senha.",
    "password-confirmation": "Repita a senha para confirmar.",
    service: "Escolha o serviço que você quer solicitar.",
    message: "Descreva sua solicitação em pelo menos 10 caracteres."
  });
  const countRecorder = new CountRecorder();
  built.repository.reportCountTo(countRecorder);
  countRecorder.assertCount(0);
});

test("same submission token is idempotent and never stores twice", () => {
  const built = buildService();
  submitAndRecord(built.service, validValues(), "token-1").assertSuccess("SOL-0001", false);
  submitAndRecord(built.service, validValues(), "token-1").assertSuccess("SOL-0001", true);
  const countRecorder = new CountRecorder();
  built.repository.reportCountTo(countRecorder);
  countRecorder.assertCount(1);
});

test("a corrected resubmission after rejection can reuse the token", () => {
  const built = buildService();
  const values = validValues();
  values.phone = "123";
  submitAndRecord(built.service, values, "token-1").assertErrors({ phone: "Informe um telefone brasileiro válido com DDD, como (11) 98765-4321." });
  submitAndRecord(built.service, validValues(), "token-1").assertSuccess("SOL-0002", false);
});

test("single field validation supports blur feedback", () => {
  const built = buildService();
  const values = validValues();
  values["password-confirmation"] = "OutraSenha#2026";
  recordErrorsFrom(built.service.validateSingleField("password-confirmation", values)).assertMatches({ "password-confirmation": "As senhas não conferem. Digite a mesma senha nos dois campos." });
  recordErrorsFrom(built.service.validateSingleField("email", values)).assertMatches({});
});

test("password strength is available to the presentation layer", () => {
  const built = buildService();
  const labels = [];
  const listener = { receivePasswordStrength: (score, label) => labels.push(label) };
  const strength = built.service.assessPasswordStrength("SenhaForte#2026");
  strength.announceTo(listener);
  assert.deepStrictEqual(labels, ["muito forte"]);
});
