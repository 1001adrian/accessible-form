class FieldError {
  #fieldName;
  #message;

  constructor(fieldName, message) {
    this.#fieldName = fieldName;
    this.#message = message;
  }

  announceTo(presenter) {
    const fieldName = this.#fieldName;
    const message = this.#message;
    presenter.presentError(fieldName, message);
  }
}

class ErrorCollection {
  #errors;

  constructor() {
    this.#errors = [];
  }

  add(error) {
    const errors = this.#errors;
    errors.push(error);
  }

  isEmpty() {
    const errors = this.#errors;
    return errors.length === 0;
  }

  presentUsing(presenter) {
    const errors = this.#errors;
    for (const error of errors) error.announceTo(presenter);
  }

  reportCountTo(listener) {
    const errors = this.#errors;
    listener.receiveErrorCount(errors.length);
  }

  reportOutcomeTo(listener) {
    if (this.isEmpty()) listener.announceNoErrors();
    if (!this.isEmpty()) listener.announceErrorsPresent();
  }
}

class FullName {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isCompleteName()) return;
    errors.add(new FieldError("name", "Informe seu nome completo, com nome e sobrenome."));
  }

  #isCompleteName() {
    const value = this.#value;
    const trimmedValue = value.trim();
    const words = trimmedValue.split(/\s+/);
    if (words.length < 2) return false;
    for (const word of words) if (!this.#isNameWord(word)) return false;
    return trimmedValue.length >= 5;
  }

  #isNameWord(word) {
    const pattern = /^[\p{L}][\p{L}'-]*$/u;
    return pattern.test(word);
  }
}

class EmailAddress {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isWellFormed()) return;
    errors.add(new FieldError("email", "Informe um e-mail válido, como nome@exemplo.com.br."));
  }

  #isWellFormed() {
    const value = this.#value;
    const trimmedValue = value.trim();
    if (trimmedValue.length > 254) return false;
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return pattern.test(trimmedValue);
  }
}

class BrazilianPhoneNumber {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isValid()) return;
    errors.add(new FieldError("phone", "Informe um telefone brasileiro válido com DDD, como (11) 98765-4321."));
  }

  #isValid() {
    const digits = this.#nationalDigits();
    if (digits.length !== 10 && digits.length !== 11) return false;
    if (!this.#hasValidAreaCode(digits)) return false;
    return this.#hasValidSubscriberNumber(digits);
  }

  #nationalDigits() {
    const value = this.#value;
    const digits = value.replace(/\D/g, "");
    if (digits.length > 11 && digits.startsWith("55")) return digits.slice(2);
    return digits;
  }

  #hasValidAreaCode(digits) {
    const areaCode = Number(digits.slice(0, 2));
    const validAreaCodes = [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99];
    return validAreaCodes.includes(areaCode);
  }

  #hasValidSubscriberNumber(digits) {
    const subscriberNumber = digits.slice(2);
    if (digits.length === 11) return subscriberNumber.startsWith("9");
    const firstDigit = subscriberNumber.charAt(0);
    return firstDigit >= "2" && firstDigit <= "5";
  }
}

class MinimumAgePolicy {
  #minimumAgeInYears;
  #referenceDate;

  constructor(minimumAgeInYears, referenceDate) {
    this.#minimumAgeInYears = minimumAgeInYears;
    this.#referenceDate = referenceDate;
  }

  isFutureDate(year, month, day) {
    const referenceDate = this.#referenceDate;
    const candidate = Date.UTC(year, month - 1, day);
    const reference = Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
    return candidate > reference;
  }

  ageInYears(year, month, day) {
    const referenceDate = this.#referenceDate;
    let age = referenceDate.getFullYear() - year;
    const birthdayMonth = month - 1;
    const birthdayHasPassed = referenceDate.getMonth() > birthdayMonth;
    const birthdayIsThisMonth = referenceDate.getMonth() === birthdayMonth;
    const birthdayDayHasPassed = referenceDate.getDate() >= day;
    if (!birthdayHasPassed && !(birthdayIsThisMonth && birthdayDayHasPassed)) age = age - 1;
    return age;
  }

  isOldEnough(year, month, day) {
    const minimumAgeInYears = this.#minimumAgeInYears;
    return this.ageInYears(year, month, day) >= minimumAgeInYears;
  }
}

class BirthDate {
  #value;
  #minimumAgePolicy;

  constructor(value, minimumAgePolicy) {
    this.#value = value || "";
    this.#minimumAgePolicy = minimumAgePolicy;
  }

  validateInto(errors) {
    const value = this.#value;
    if (value === "") return this.#addError(errors, "Informe sua data de nascimento.");
    const parts = this.#parsedParts();
    if (parts === null) return this.#addError(errors, "Informe uma data de nascimento válida.");
    this.#validateParsedDate(parts, errors);
  }

  #addError(errors, message) {
    errors.add(new FieldError("birth-date", message));
  }

  #parsedParts() {
    const value = this.#value;
    const pattern = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = pattern.exec(value);
    if (match === null) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (!this.#isRealCalendarDate(year, month, day)) return null;
    return { year: year, month: month, day: day };
  }

  #isRealCalendarDate(year, month, day) {
    const candidate = new Date(Date.UTC(year, month - 1, day));
    if (candidate.getUTCFullYear() !== year) return false;
    if (candidate.getUTCMonth() !== month - 1) return false;
    return candidate.getUTCDate() === day;
  }

  #validateParsedDate(parts, errors) {
    const policy = this.#minimumAgePolicy;
    const year = parts.year;
    const month = parts.month;
    const day = parts.day;
    if (policy.isFutureDate(year, month, day)) return this.#addError(errors, "A data de nascimento não pode estar no futuro.");
    if (policy.ageInYears(year, month, day) > 120) return this.#addError(errors, "Confira o ano da data de nascimento.");
    if (!policy.isOldEnough(year, month, day)) return this.#addError(errors, "É preciso ter pelo menos 18 anos para enviar a solicitação.");
  }
}

class RequirementList {
  #requirements;

  constructor() {
    this.#requirements = [];
  }

  add(requirement) {
    const requirements = this.#requirements;
    requirements.push(requirement);
  }

  isEmpty() {
    const requirements = this.#requirements;
    return requirements.length === 0;
  }

  describe() {
    const requirements = this.#requirements;
    if (requirements.length === 1) return requirements[0];
    const allButLast = requirements.slice(0, -1);
    const joined = allButLast.join(", ");
    const last = requirements[requirements.length - 1];
    return joined + " e " + last;
  }
}

class PasswordStrength {
  #score;
  #label;

  constructor(score, label) {
    this.#score = score;
    this.#label = label;
  }

  announceTo(listener) {
    const score = this.#score;
    const label = this.#label;
    listener.receivePasswordStrength(score, label);
  }
}

class PasswordStrengthPolicy {
  missingRequirementsFor(value) {
    const requirements = new RequirementList();
    if (value.length < 10) requirements.add("pelo menos 10 caracteres");
    if (!/[a-zà-öø-ÿ]/.test(value)) requirements.add("uma letra minúscula");
    if (!/[A-ZÀ-ÖØ-Þ]/.test(value)) requirements.add("uma letra maiúscula");
    if (!/\d/.test(value)) requirements.add("um número");
    if (!/[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s]/.test(value)) requirements.add("um símbolo, como ! ou #");
    return requirements;
  }

  assessValue(value) {
    if (value === "") return new PasswordStrength(0, "");
    const score = this.#scoreFor(value);
    return new PasswordStrength(score, this.#labelFor(score));
  }

  #scoreFor(value) {
    let score = 0;
    if (value.length >= 10) score = score + 1;
    if (value.length >= 14) score = score + 1;
    if (/[a-zà-öø-ÿ]/.test(value) && /[A-ZÀ-ÖØ-Þ]/.test(value)) score = score + 1;
    if (/\d/.test(value)) score = score + 1;
    if (/[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s]/.test(value)) score = score + 1;
    if (score > 4) return 4;
    return score;
  }

  #labelFor(score) {
    const labels = ["muito fraca", "fraca", "média", "forte", "muito forte"];
    return labels[score];
  }
}

class Password {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    const value = this.#value;
    if (value === "") return this.#addError(errors, "Crie uma senha.");
    const policy = new PasswordStrengthPolicy();
    const missingRequirements = policy.missingRequirementsFor(value);
    if (missingRequirements.isEmpty()) return;
    const description = missingRequirements.describe();
    this.#addError(errors, "A senha precisa ter " + description + ".");
  }

  assessStrengthUsing(policy) {
    const value = this.#value;
    return policy.assessValue(value);
  }

  #addError(errors, message) {
    errors.add(new FieldError("password", message));
  }
}

class PasswordConfirmation {
  #value;
  #expectedValue;

  constructor(value, expectedValue) {
    this.#value = value || "";
    this.#expectedValue = expectedValue || "";
  }

  validateInto(errors) {
    const value = this.#value;
    if (value === "") return this.#addError(errors, "Repita a senha para confirmar.");
    if (value === this.#expectedValue) return;
    this.#addError(errors, "As senhas não conferem. Digite a mesma senha nos dois campos.");
  }

  #addError(errors, message) {
    errors.add(new FieldError("password-confirmation", message));
  }
}

class Credentials {
  #password;
  #passwordConfirmation;

  constructor(password, passwordConfirmation) {
    this.#password = password;
    this.#passwordConfirmation = passwordConfirmation;
  }

  validateInto(errors) {
    const password = this.#password;
    const passwordConfirmation = this.#passwordConfirmation;
    password.validateInto(errors);
    passwordConfirmation.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const password = this.#password;
    const passwordConfirmation = this.#passwordConfirmation;
    if (fieldName === "password") password.validateInto(errors);
    if (fieldName === "password-confirmation") passwordConfirmation.validateInto(errors);
  }
}

class ServiceChoice {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isKnownService()) return;
    errors.add(new FieldError("service", "Escolha o serviço que você quer solicitar."));
  }

  #isKnownService() {
    const value = this.#value;
    const knownServices = ["certificate", "registration", "support"];
    return knownServices.includes(value);
  }
}

class RequestMessage {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    const value = this.#value;
    const trimmedValue = value.trim();
    if (trimmedValue.length < 10) return this.#addError(errors, "Descreva sua solicitação em pelo menos 10 caracteres.");
    if (trimmedValue.length > 1000) return this.#addError(errors, "A descrição pode ter no máximo 1000 caracteres.");
  }

  #addError(errors, message) {
    errors.add(new FieldError("message", message));
  }
}

class RequestDetails {
  #serviceChoice;
  #requestMessage;

  constructor(serviceChoice, requestMessage) {
    this.#serviceChoice = serviceChoice;
    this.#requestMessage = requestMessage;
  }

  validateInto(errors) {
    const serviceChoice = this.#serviceChoice;
    const requestMessage = this.#requestMessage;
    serviceChoice.validateInto(errors);
    requestMessage.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const serviceChoice = this.#serviceChoice;
    const requestMessage = this.#requestMessage;
    if (fieldName === "service") serviceChoice.validateInto(errors);
    if (fieldName === "message") requestMessage.validateInto(errors);
  }
}

class RequestContent {
  #credentials;
  #requestDetails;

  constructor(credentials, requestDetails) {
    this.#credentials = credentials;
    this.#requestDetails = requestDetails;
  }

  validateInto(errors) {
    const credentials = this.#credentials;
    const requestDetails = this.#requestDetails;
    credentials.validateInto(errors);
    requestDetails.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const credentials = this.#credentials;
    const requestDetails = this.#requestDetails;
    credentials.validateFieldInto(fieldName, errors);
    requestDetails.validateFieldInto(fieldName, errors);
  }
}

class ApplicantProfile {
  #fullName;
  #birthDate;

  constructor(fullName, birthDate) {
    this.#fullName = fullName;
    this.#birthDate = birthDate;
  }

  validateInto(errors) {
    const fullName = this.#fullName;
    const birthDate = this.#birthDate;
    fullName.validateInto(errors);
    birthDate.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const fullName = this.#fullName;
    const birthDate = this.#birthDate;
    if (fieldName === "name") fullName.validateInto(errors);
    if (fieldName === "birth-date") birthDate.validateInto(errors);
  }
}

class ContactDetails {
  #emailAddress;
  #brazilianPhoneNumber;

  constructor(emailAddress, brazilianPhoneNumber) {
    this.#emailAddress = emailAddress;
    this.#brazilianPhoneNumber = brazilianPhoneNumber;
  }

  validateInto(errors) {
    const emailAddress = this.#emailAddress;
    const brazilianPhoneNumber = this.#brazilianPhoneNumber;
    emailAddress.validateInto(errors);
    brazilianPhoneNumber.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const emailAddress = this.#emailAddress;
    const brazilianPhoneNumber = this.#brazilianPhoneNumber;
    if (fieldName === "email") emailAddress.validateInto(errors);
    if (fieldName === "phone") brazilianPhoneNumber.validateInto(errors);
  }
}

class ApplicantId {
  #value;

  constructor(value) {
    this.#value = value;
  }
}

class ServiceRequestId {
  #value;

  constructor(value) {
    this.#value = value;
  }

  announceTo(listener) {
    const value = this.#value;
    listener.receiveProtocol(value);
  }
}

class SubmissionToken {
  #value;

  constructor(value) {
    this.#value = value;
  }

  matches(otherToken) {
    return otherToken.hasValue(this.#value);
  }

  hasValue(value) {
    return this.#value === value;
  }
}

class SubmissionStatus {
  #value;

  constructor(value) {
    this.#value = value;
  }

  static draft() {
    return new SubmissionStatus("draft");
  }

  static submitted() {
    return new SubmissionStatus("submitted");
  }

  isSubmitted() {
    return this.#value === "submitted";
  }
}

class DuplicateSubmissionError extends Error {
  constructor() {
    super("Esta solicitação já foi enviada e não pode ser enviada de novo.");
    this.name = "DuplicateSubmissionError";
  }
}

class Applicant {
  #identity;
  #profile;
  #contactDetails;

  constructor(identity, profile, contactDetails) {
    this.#identity = identity;
    this.#profile = profile;
    this.#contactDetails = contactDetails;
  }

  validateInto(errors) {
    const profile = this.#profile;
    const contactDetails = this.#contactDetails;
    profile.validateInto(errors);
    contactDetails.validateInto(errors);
  }

  validateFieldInto(fieldName, errors) {
    const profile = this.#profile;
    const contactDetails = this.#contactDetails;
    profile.validateFieldInto(fieldName, errors);
    contactDetails.validateFieldInto(fieldName, errors);
  }
}

class ServiceRequest {
  #identity;
  #applicant;
  #content;
  #status;
  #submissionToken;

  constructor(identity, applicant, content, status, submissionToken) {
    this.#identity = identity;
    this.#applicant = applicant;
    this.#content = content;
    this.#status = status;
    this.#submissionToken = submissionToken;
  }

  validate() {
    const errors = new ErrorCollection();
    const applicant = this.#applicant;
    const content = this.#content;
    applicant.validateInto(errors);
    content.validateInto(errors);
    return errors;
  }

  validateField(fieldName) {
    const errors = new ErrorCollection();
    const applicant = this.#applicant;
    const content = this.#content;
    applicant.validateFieldInto(fieldName, errors);
    content.validateFieldInto(fieldName, errors);
    return errors;
  }

  markAsSubmitted() {
    const status = this.#status;
    if (status.isSubmitted()) throw new DuplicateSubmissionError();
    this.#status = SubmissionStatus.submitted();
  }

  matchesSubmissionToken(submissionToken) {
    const ownToken = this.#submissionToken;
    return ownToken.matches(submissionToken);
  }

  announceProtocolTo(listener) {
    const identity = this.#identity;
    identity.announceTo(listener);
  }
}

if (typeof module !== "undefined") module.exports = { FieldError, ErrorCollection, FullName, EmailAddress, BrazilianPhoneNumber, MinimumAgePolicy, BirthDate, Password, PasswordConfirmation, PasswordStrengthPolicy, Credentials, ServiceChoice, RequestMessage, RequestDetails, RequestContent, ApplicantProfile, ContactDetails, ApplicantId, ServiceRequestId, SubmissionToken, SubmissionStatus, DuplicateSubmissionError, Applicant, ServiceRequest };
