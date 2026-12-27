const test = require("node:test");
const assert = require("node:assert");
const { ErrorCollection, FullName, EmailAddress, BrazilianPhoneNumber, MinimumAgePolicy, BirthDate, Password, PasswordConfirmation, PasswordStrengthPolicy, ServiceChoice, RequestMessage, DuplicateSubmissionError } = require("./domain.js");
const { FixedClock, SequentialIdentityGenerator, ServiceRequestFactory } = require("./application.js");
const { recordErrorsFrom, validValues } = require("./recorders.js");

function recordValueObjectErrors(valueObject) {
  const errors = new ErrorCollection();
  valueObject.validateInto(errors);
  return recordErrorsFrom(errors);
}

function birthDateWithReference(value) {
  const referenceDate = new Date(2026, 11, 27);
  const policy = new MinimumAgePolicy(18, referenceDate);
  return new BirthDate(value, policy);
}

test("full name requires first and last name with letters", () => {
  recordValueObjectErrors(new FullName("Ana Silva")).assertMatches({});
  recordValueObjectErrors(new FullName("Maria Clara Souza")).assertMatches({});
  recordValueObjectErrors(new FullName("Ana")).assertMatches({ name: "Informe seu nome completo, com nome e sobrenome." });
  recordValueObjectErrors(new FullName("Ana123 Silva")).assertMatches({ name: "Informe seu nome completo, com nome e sobrenome." });
  recordValueObjectErrors(new FullName("  ")).assertMatches({ name: "Informe seu nome completo, com nome e sobrenome." });
});

test("email address must be well formed", () => {
  recordValueObjectErrors(new EmailAddress("ana@exemplo.com.br")).assertMatches({});
  recordValueObjectErrors(new EmailAddress("ana@exemplo")).assertMatches({ email: "Informe um e-mail válido, como nome@exemplo.com.br." });
  recordValueObjectErrors(new EmailAddress("ana exemplo.com")).assertMatches({ email: "Informe um e-mail válido, como nome@exemplo.com.br." });
  recordValueObjectErrors(new EmailAddress("")).assertMatches({ email: "Informe um e-mail válido, como nome@exemplo.com.br." });
});

test("brazilian phone accepts mobile, landline, mask and country code", () => {
  recordValueObjectErrors(new BrazilianPhoneNumber("(11) 98765-4321")).assertMatches({});
  recordValueObjectErrors(new BrazilianPhoneNumber("11987654321")).assertMatches({});
  recordValueObjectErrors(new BrazilianPhoneNumber("+55 11 98765-4321")).assertMatches({});
  recordValueObjectErrors(new BrazilianPhoneNumber("(11) 3456-7890")).assertMatches({});
});

test("brazilian phone rejects invalid area code and subscriber numbers", () => {
  const expected = { phone: "Informe um telefone brasileiro válido com DDD, como (11) 98765-4321." };
  recordValueObjectErrors(new BrazilianPhoneNumber("(10) 98765-4321")).assertMatches(expected);
  recordValueObjectErrors(new BrazilianPhoneNumber("(11) 88765-4321")).assertMatches(expected);
  recordValueObjectErrors(new BrazilianPhoneNumber("(11) 9456-7890")).assertMatches(expected);
  recordValueObjectErrors(new BrazilianPhoneNumber("98765-4321")).assertMatches(expected);
  recordValueObjectErrors(new BrazilianPhoneNumber("")).assertMatches(expected);
});

test("birth date accepts an adult and the exact eighteenth birthday", () => {
  recordValueObjectErrors(birthDateWithReference("1990-05-20")).assertMatches({});
  recordValueObjectErrors(birthDateWithReference("2008-12-27")).assertMatches({});
});

test("birth date rejects underage, future, impossible and empty dates", () => {
  recordValueObjectErrors(birthDateWithReference("2008-12-28")).assertMatches({ "birth-date": "É preciso ter pelo menos 18 anos para enviar a solicitação." });
  recordValueObjectErrors(birthDateWithReference("2027-01-01")).assertMatches({ "birth-date": "A data de nascimento não pode estar no futuro." });
  recordValueObjectErrors(birthDateWithReference("1990-02-30")).assertMatches({ "birth-date": "Informe uma data de nascimento válida." });
  recordValueObjectErrors(birthDateWithReference("20/05/1990")).assertMatches({ "birth-date": "Informe uma data de nascimento válida." });
  recordValueObjectErrors(birthDateWithReference("")).assertMatches({ "birth-date": "Informe sua data de nascimento." });
  recordValueObjectErrors(birthDateWithReference("1800-01-01")).assertMatches({ "birth-date": "Confira o ano da data de nascimento." });
});

test("password explains every missing requirement in portuguese", () => {
  recordValueObjectErrors(new Password("SenhaForte#2026")).assertMatches({});
  recordValueObjectErrors(new Password("")).assertMatches({ password: "Crie uma senha." });
  recordValueObjectErrors(new Password("abc")).assertMatches({ password: "A senha precisa ter pelo menos 10 caracteres, uma letra maiúscula, um número e um símbolo, como ! ou #." });
  recordValueObjectErrors(new Password("senhaforte#2026")).assertMatches({ password: "A senha precisa ter uma letra maiúscula." });
});

test("password strength policy labels strength from weak to very strong", () => {
  const policy = new PasswordStrengthPolicy();
  const labels = [];
  const listener = { receivePasswordStrength: (score, label) => labels.push(score + ":" + label) };
  policy.assessValue("").announceTo(listener);
  policy.assessValue("abc").announceTo(listener);
  policy.assessValue("SenhaForte#2026").announceTo(listener);
  assert.deepStrictEqual(labels, ["0:", "0:muito fraca", "4:muito forte"]);
});

test("password confirmation must repeat the password", () => {
  recordValueObjectErrors(new PasswordConfirmation("SenhaForte#2026", "SenhaForte#2026")).assertMatches({});
  recordValueObjectErrors(new PasswordConfirmation("", "SenhaForte#2026")).assertMatches({ "password-confirmation": "Repita a senha para confirmar." });
  recordValueObjectErrors(new PasswordConfirmation("OutraSenha#2026", "SenhaForte#2026")).assertMatches({ "password-confirmation": "As senhas não conferem. Digite a mesma senha nos dois campos." });
});

test("service choice only accepts known services", () => {
  recordValueObjectErrors(new ServiceChoice("certificate")).assertMatches({});
  recordValueObjectErrors(new ServiceChoice("")).assertMatches({ service: "Escolha o serviço que você quer solicitar." });
  recordValueObjectErrors(new ServiceChoice("unknown")).assertMatches({ service: "Escolha o serviço que você quer solicitar." });
});

test("request message enforces minimum and maximum length", () => {
  recordValueObjectErrors(new RequestMessage("Preciso de ajuda com o cadastro.")).assertMatches({});
  recordValueObjectErrors(new RequestMessage("ajuda")).assertMatches({ message: "Descreva sua solicitação em pelo menos 10 caracteres." });
  const longMessage = "a".repeat(1001);
  recordValueObjectErrors(new RequestMessage(longMessage)).assertMatches({ message: "A descrição pode ter no máximo 1000 caracteres." });
});

test("aggregate protects the submitted invariant", () => {
  const clock = new FixedClock(new Date(2026, 11, 27));
  const factory = new ServiceRequestFactory(clock, new SequentialIdentityGenerator());
  const serviceRequest = factory.createFrom(validValues(), "token-1");
  serviceRequest.markAsSubmitted();
  assert.throws(() => serviceRequest.markAsSubmitted(), DuplicateSubmissionError);
});

test("aggregate validates a single field without reporting the others", () => {
  const clock = new FixedClock(new Date(2026, 11, 27));
  const factory = new ServiceRequestFactory(clock, new SequentialIdentityGenerator());
  const values = validValues();
  values.phone = "123";
  values.email = "invalido";
  const serviceRequest = factory.createForValidation(values);
  recordErrorsFrom(serviceRequest.validateField("phone")).assertMatches({ phone: "Informe um telefone brasileiro válido com DDD, como (11) 98765-4321." });
  recordErrorsFrom(serviceRequest.validateField("name")).assertMatches({});
});
