if (typeof module !== "undefined") Object.assign(globalThis, require("./domain.js"));

class SystemClock {
  now() {
    return new Date();
  }
}

class FixedClock {
  #fixedDate;

  constructor(fixedDate) {
    this.#fixedDate = fixedDate;
  }

  now() {
    const fixedDate = this.#fixedDate;
    return new Date(fixedDate.getTime());
  }
}

class RandomIdentityGenerator {
  generateApplicantIdentity() {
    return "APL-" + this.#randomSuffix();
  }

  generateRequestIdentity() {
    return "SOL-" + this.#randomSuffix();
  }

  #randomSuffix() {
    const randomValue = crypto.randomUUID();
    const suffix = randomValue.slice(0, 8);
    return suffix.toUpperCase();
  }
}

class SequentialIdentityGenerator {
  #nextApplicantNumber;
  #nextRequestNumber;

  constructor() {
    this.#nextApplicantNumber = 1;
    this.#nextRequestNumber = 1;
  }

  generateApplicantIdentity() {
    const number = this.#nextApplicantNumber;
    this.#nextApplicantNumber = number + 1;
    return "APL-" + this.#padded(number);
  }

  generateRequestIdentity() {
    const number = this.#nextRequestNumber;
    this.#nextRequestNumber = number + 1;
    return "SOL-" + this.#padded(number);
  }

  #padded(number) {
    const text = String(number);
    return text.padStart(4, "0");
  }
}

class ServiceRequestFactory {
  #clock;
  #identityGenerator;

  constructor(clock, identityGenerator) {
    this.#clock = clock;
    this.#identityGenerator = identityGenerator;
  }

  createFrom(values, submissionTokenValue) {
    const identityGenerator = this.#identityGenerator;
    const applicantIdentity = new ApplicantId(identityGenerator.generateApplicantIdentity());
    const requestIdentity = new ServiceRequestId(identityGenerator.generateRequestIdentity());
    const submissionToken = new SubmissionToken(submissionTokenValue);
    return this.#build(values, applicantIdentity, requestIdentity, submissionToken);
  }

  createForValidation(values) {
    const applicantIdentity = new ApplicantId("APL-VALIDACAO");
    const requestIdentity = new ServiceRequestId("SOL-VALIDACAO");
    const submissionToken = new SubmissionToken("validacao");
    return this.#build(values, applicantIdentity, requestIdentity, submissionToken);
  }

  #build(values, applicantIdentity, requestIdentity, submissionToken) {
    const applicant = this.#buildApplicant(values, applicantIdentity);
    const content = this.#buildContent(values);
    const status = SubmissionStatus.draft();
    return new ServiceRequest(requestIdentity, applicant, content, status, submissionToken);
  }

  #buildApplicant(values, applicantIdentity) {
    const clock = this.#clock;
    const minimumAgePolicy = new MinimumAgePolicy(18, clock.now());
    const fullName = new FullName(values.name);
    const birthDate = new BirthDate(values["birth-date"], minimumAgePolicy);
    const profile = new ApplicantProfile(fullName, birthDate);
    const emailAddress = new EmailAddress(values.email);
    const brazilianPhoneNumber = new BrazilianPhoneNumber(values.phone);
    const contactDetails = new ContactDetails(emailAddress, brazilianPhoneNumber);
    return new Applicant(applicantIdentity, profile, contactDetails);
  }

  #buildContent(values) {
    const password = new Password(values.password);
    const passwordConfirmation = new PasswordConfirmation(values["password-confirmation"], values.password);
    const credentials = new Credentials(password, passwordConfirmation);
    const serviceChoice = new ServiceChoice(values.service);
    const requestMessage = new RequestMessage(values.message);
    const requestDetails = new RequestDetails(serviceChoice, requestMessage);
    return new RequestContent(credentials, requestDetails);
  }
}

class ProtocolRecorder {
  #protocol;

  constructor() {
    this.#protocol = "";
  }

  receiveProtocol(protocol) {
    this.#protocol = protocol;
  }

  protocol() {
    return this.#protocol;
  }
}

class SuccessfulSubmission {
  #protocol;
  #wasAlreadySubmitted;

  constructor(protocol, wasAlreadySubmitted) {
    this.#protocol = protocol;
    this.#wasAlreadySubmitted = wasAlreadySubmitted;
  }

  presentTo(presenter) {
    const protocol = this.#protocol;
    const wasAlreadySubmitted = this.#wasAlreadySubmitted;
    presenter.presentSuccess(protocol, wasAlreadySubmitted);
  }
}

class RejectedSubmission {
  #errors;

  constructor(errors) {
    this.#errors = errors;
  }

  presentTo(presenter) {
    const errors = this.#errors;
    presenter.presentErrors(errors);
  }
}

class SubmitServiceRequest {
  #repository;
  #factory;

  constructor(repository, factory) {
    this.#repository = repository;
    this.#factory = factory;
  }

  submit(values, submissionTokenValue) {
    const repository = this.#repository;
    const submissionToken = new SubmissionToken(submissionTokenValue);
    const existingRequest = repository.findBySubmissionToken(submissionToken);
    if (existingRequest !== null) return this.#alreadySubmitted(existingRequest);
    return this.#submitNewRequest(values, submissionTokenValue);
  }

  validateSingleField(fieldName, values) {
    const factory = this.#factory;
    const serviceRequest = factory.createForValidation(values);
    return serviceRequest.validateField(fieldName);
  }

  assessPasswordStrength(passwordValue) {
    const password = new Password(passwordValue);
    const policy = new PasswordStrengthPolicy();
    return password.assessStrengthUsing(policy);
  }

  #alreadySubmitted(existingRequest) {
    const recorder = new ProtocolRecorder();
    existingRequest.announceProtocolTo(recorder);
    return new SuccessfulSubmission(recorder.protocol(), true);
  }

  #submitNewRequest(values, submissionTokenValue) {
    const factory = this.#factory;
    const repository = this.#repository;
    const serviceRequest = factory.createFrom(values, submissionTokenValue);
    const errors = serviceRequest.validate();
    if (!errors.isEmpty()) return new RejectedSubmission(errors);
    serviceRequest.markAsSubmitted();
    repository.save(serviceRequest);
    const recorder = new ProtocolRecorder();
    serviceRequest.announceProtocolTo(recorder);
    return new SuccessfulSubmission(recorder.protocol(), false);
  }
}

if (typeof module !== "undefined") module.exports = { SystemClock, FixedClock, RandomIdentityGenerator, SequentialIdentityGenerator, ServiceRequestFactory, SuccessfulSubmission, RejectedSubmission, SubmitServiceRequest };
