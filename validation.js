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

  presentUsing(presenter) {
    const errors = this.#errors;
    for (const error of errors) error.announceTo(presenter);
  }

  reportOutcomeTo(listener) {
    const errors = this.#errors;
    const isEmpty = errors.length === 0;
    if (isEmpty) listener.announceNoErrors();
    if (!isEmpty) listener.announceErrorsPresent();
  }
}

class FullName {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isLongEnough()) return;
    errors.add(new FieldError("name", "Enter your full name."));
  }

  #isLongEnough() {
    const value = this.#value;
    const trimmedValue = value.trim();
    return trimmedValue.length >= 3;
  }
}

class EmailAddress {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isWellFormed()) return;
    errors.add(new FieldError("email", "Enter a valid email address."));
  }

  #isWellFormed() {
    const pattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    const value = this.#value;
    return pattern.test(value);
  }
}

class ServiceChoice {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isChosen()) return;
    errors.add(new FieldError("service", "Choose a service."));
  }

  #isChosen() {
    const value = this.#value;
    return value !== "";
  }
}

class RequestMessage {
  #value;

  constructor(value) {
    this.#value = value || "";
  }

  validateInto(errors) {
    if (this.#isLongEnough()) return;
    errors.add(new FieldError("message", "Describe your request in at least 10 characters."));
  }

  #isLongEnough() {
    const value = this.#value;
    const trimmedValue = value.trim();
    return trimmedValue.length >= 10;
  }
}

class ApplicantDetails {
  #fullName;
  #emailAddress;

  constructor(fullName, emailAddress) {
    this.#fullName = fullName;
    this.#emailAddress = emailAddress;
  }

  validateInto(errors) {
    const fullName = this.#fullName;
    const emailAddress = this.#emailAddress;
    fullName.validateInto(errors);
    emailAddress.validateInto(errors);
  }
}

class ServiceRequest {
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
}

class Application {
  #applicantDetails;
  #serviceRequest;

  constructor(applicantDetails, serviceRequest) {
    this.#applicantDetails = applicantDetails;
    this.#serviceRequest = serviceRequest;
  }

  static fromSubmittedValues(values) {
    const fullName = new FullName(values.name);
    const emailAddress = new EmailAddress(values.email);
    const applicantDetails = new ApplicantDetails(fullName, emailAddress);
    const serviceChoice = new ServiceChoice(values.service);
    const requestMessage = new RequestMessage(values.message);
    const serviceRequest = new ServiceRequest(serviceChoice, requestMessage);
    return new Application(applicantDetails, serviceRequest);
  }

  validate() {
    const errors = new ErrorCollection();
    const applicantDetails = this.#applicantDetails;
    const serviceRequest = this.#serviceRequest;
    applicantDetails.validateInto(errors);
    serviceRequest.validateInto(errors);
    return errors;
  }
}

if (typeof module !== "undefined") module.exports = { Application };
