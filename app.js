class FormField {
  #inputElement;
  #errorElement;

  constructor(inputElement, errorElement) {
    this.#inputElement = inputElement;
    this.#errorElement = errorElement;
  }

  clear() {
    const errorElement = this.#errorElement;
    errorElement.textContent = "";
    const inputElement = this.#inputElement;
    inputElement.removeAttribute("aria-invalid");
  }

  showError(message) {
    const errorElement = this.#errorElement;
    errorElement.textContent = message;
    const inputElement = this.#inputElement;
    inputElement.setAttribute("aria-invalid", "true");
  }

  isInvalid() {
    const inputElement = this.#inputElement;
    return inputElement.getAttribute("aria-invalid") === "true";
  }

  hasValue() {
    const inputElement = this.#inputElement;
    const value = inputElement.value;
    return value.trim() !== "";
  }

  focus() {
    const inputElement = this.#inputElement;
    inputElement.focus();
  }

  attachListeners(fieldName, handler) {
    const inputElement = this.#inputElement;
    inputElement.addEventListener("blur", () => handler.handleBlur(fieldName));
    inputElement.addEventListener("input", () => handler.handleInput(fieldName));
    inputElement.addEventListener("change", () => handler.handleInput(fieldName));
  }
}

class NamedFormField {
  #name;
  #formField;

  constructor(name, formField) {
    this.#name = name;
    this.#formField = formField;
  }

  static fromDocument(name) {
    const inputElement = document.getElementById(name);
    const errorElement = document.getElementById(name + "-error");
    const formField = new FormField(inputElement, errorElement);
    return new NamedFormField(name, formField);
  }

  clear() {
    const formField = this.#formField;
    formField.clear();
  }

  clearIfMatches(fieldName) {
    if (fieldName !== this.#name) return;
    this.clear();
  }

  showErrorIfMatches(fieldName, message) {
    if (fieldName !== this.#name) return;
    const formField = this.#formField;
    formField.showError(message);
  }

  focusIfMatches(fieldName) {
    if (fieldName !== this.#name) return;
    const formField = this.#formField;
    formField.focus();
  }

  isInvalidIfMatches(fieldName) {
    if (fieldName !== this.#name) return false;
    const formField = this.#formField;
    return formField.isInvalid();
  }

  hasValueIfMatches(fieldName) {
    if (fieldName !== this.#name) return false;
    const formField = this.#formField;
    return formField.hasValue();
  }

  attachListeners(handler) {
    const formField = this.#formField;
    const name = this.#name;
    formField.attachListeners(name, handler);
  }
}

class FormFields {
  #namedFields;
  #formElement;

  constructor(namedFields, formElement) {
    this.#namedFields = namedFields;
    this.#formElement = formElement;
  }

  static standard(formElement) {
    const namedFields = [
      NamedFormField.fromDocument("name"),
      NamedFormField.fromDocument("birth-date"),
      NamedFormField.fromDocument("email"),
      NamedFormField.fromDocument("phone"),
      NamedFormField.fromDocument("password"),
      NamedFormField.fromDocument("password-confirmation"),
      NamedFormField.fromDocument("service"),
      NamedFormField.fromDocument("message")
    ];
    return new FormFields(namedFields, formElement);
  }

  clearAll() {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.clear();
  }

  clearField(fieldName) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.clearIfMatches(fieldName);
  }

  showError(fieldName, message) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.showErrorIfMatches(fieldName, message);
  }

  focusField(fieldName) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.focusIfMatches(fieldName);
  }

  fieldIsInvalid(fieldName) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) if (namedField.isInvalidIfMatches(fieldName)) return true;
    return false;
  }

  fieldHasValue(fieldName) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) if (namedField.hasValueIfMatches(fieldName)) return true;
    return false;
  }

  attachListeners(handler) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.attachListeners(handler);
  }

  collectValues() {
    const formElement = this.#formElement;
    const formData = new FormData(formElement);
    const entries = formData.entries();
    return Object.fromEntries(entries);
  }

  resetForm() {
    const formElement = this.#formElement;
    formElement.reset();
  }
}

class ErrorSummaryItem {
  #fieldName;
  #message;

  constructor(fieldName, message) {
    this.#fieldName = fieldName;
    this.#message = message;
  }

  appendTo(listElement, focusHandler) {
    const listItem = document.createElement("li");
    const link = document.createElement("a");
    const fieldName = this.#fieldName;
    const message = this.#message;
    link.href = "#" + fieldName;
    link.textContent = message;
    link.addEventListener("click", (event) => this.#handleClick(event, focusHandler));
    listItem.appendChild(link);
    listElement.appendChild(listItem);
  }

  #handleClick(event, focusHandler) {
    event.preventDefault();
    const fieldName = this.#fieldName;
    focusHandler(fieldName);
  }
}

class ErrorSummary {
  #summaryElement;
  #listElement;

  constructor(summaryElement, listElement) {
    this.#summaryElement = summaryElement;
    this.#listElement = listElement;
  }

  clear() {
    const listElement = this.#listElement;
    listElement.innerHTML = "";
  }

  hide() {
    const summaryElement = this.#summaryElement;
    summaryElement.hidden = true;
  }

  setTitleForCount(errorCount) {
    const summaryElement = this.#summaryElement;
    const titleElement = summaryElement.querySelector("h2");
    if (errorCount === 1) titleElement.textContent = "Há 1 problema no formulário";
    if (errorCount > 1) titleElement.textContent = "Há " + errorCount + " problemas no formulário";
  }

  addError(fieldName, message, focusHandler) {
    const item = new ErrorSummaryItem(fieldName, message);
    const listElement = this.#listElement;
    item.appendTo(listElement, focusHandler);
  }

  showAndFocus() {
    const summaryElement = this.#summaryElement;
    summaryElement.hidden = false;
    summaryElement.focus();
  }
}

class SuccessMessage {
  #element;

  constructor(element) {
    this.#element = element;
  }

  clear() {
    const element = this.#element;
    element.textContent = "";
  }

  show(protocol, wasAlreadySubmitted) {
    const element = this.#element;
    if (wasAlreadySubmitted) element.textContent = "Esta solicitação já tinha sido enviada. Protocolo: " + protocol + ". Nada foi enviado de novo.";
    if (!wasAlreadySubmitted) element.textContent = "Solicitação enviada (demonstração: nada saiu do seu navegador). Protocolo: " + protocol + ".";
  }
}

class LiveAnnouncer {
  #element;

  constructor(element) {
    this.#element = element;
  }

  announce(message) {
    const element = this.#element;
    element.textContent = "";
    setTimeout(() => this.#setMessage(message), 30);
  }

  #setMessage(message) {
    const element = this.#element;
    element.textContent = message;
  }
}

class UserAnnouncements {
  #successMessage;
  #liveAnnouncer;

  constructor(successMessage, liveAnnouncer) {
    this.#successMessage = successMessage;
    this.#liveAnnouncer = liveAnnouncer;
  }

  clearSuccess() {
    const successMessage = this.#successMessage;
    successMessage.clear();
  }

  showSuccess(protocol, wasAlreadySubmitted) {
    const successMessage = this.#successMessage;
    successMessage.show(protocol, wasAlreadySubmitted);
  }

  announce(message) {
    const liveAnnouncer = this.#liveAnnouncer;
    liveAnnouncer.announce(message);
  }
}

class FormFeedback {
  #errorSummary;
  #announcements;

  constructor(errorSummary, announcements) {
    this.#errorSummary = errorSummary;
    this.#announcements = announcements;
  }

  static standard() {
    const summaryElement = document.getElementById("error-summary");
    const listElement = document.getElementById("error-list");
    const errorSummary = new ErrorSummary(summaryElement, listElement);
    const successElement = document.getElementById("success");
    const successMessage = new SuccessMessage(successElement);
    const announcerElement = document.getElementById("announcer");
    const liveAnnouncer = new LiveAnnouncer(announcerElement);
    const announcements = new UserAnnouncements(successMessage, liveAnnouncer);
    return new FormFeedback(errorSummary, announcements);
  }

  prepareForPresentation() {
    const errorSummary = this.#errorSummary;
    errorSummary.clear();
    errorSummary.hide();
    const announcements = this.#announcements;
    announcements.clearSuccess();
  }

  receiveErrorCount(errorCount) {
    const errorSummary = this.#errorSummary;
    errorSummary.setTitleForCount(errorCount);
  }

  addErrorLink(fieldName, message, focusHandler) {
    const errorSummary = this.#errorSummary;
    errorSummary.addError(fieldName, message, focusHandler);
  }

  announceErrorsPresent() {
    const errorSummary = this.#errorSummary;
    errorSummary.showAndFocus();
  }

  showSuccess(protocol, wasAlreadySubmitted) {
    const announcements = this.#announcements;
    announcements.showSuccess(protocol, wasAlreadySubmitted);
  }

  announce(message) {
    const announcements = this.#announcements;
    announcements.announce(message);
  }
}

class PasswordStrengthMeter {
  #meterElement;
  #textElement;

  constructor(meterElement, textElement) {
    this.#meterElement = meterElement;
    this.#textElement = textElement;
  }

  static standard() {
    const meterElement = document.getElementById("password-strength");
    const textElement = document.getElementById("password-strength-text");
    return new PasswordStrengthMeter(meterElement, textElement);
  }

  receivePasswordStrength(score, label) {
    const meterElement = this.#meterElement;
    meterElement.value = score;
    const textElement = this.#textElement;
    const message = this.#messageFor(label);
    if (textElement.textContent === message) return;
    textElement.textContent = message;
  }

  reset() {
    this.receivePasswordStrength(0, "");
  }

  #messageFor(label) {
    if (label === "") return "";
    return "Força da senha: " + label + ".";
  }
}

class PasswordVisibilityToggle {
  #buttonElement;
  #inputElement;

  constructor(buttonElement, inputElement) {
    this.#buttonElement = buttonElement;
    this.#inputElement = inputElement;
  }

  static fromDocument(buttonId, inputId) {
    const buttonElement = document.getElementById(buttonId);
    const inputElement = document.getElementById(inputId);
    return new PasswordVisibilityToggle(buttonElement, inputElement);
  }

  attach() {
    const buttonElement = this.#buttonElement;
    buttonElement.addEventListener("click", () => this.#toggle());
  }

  #toggle() {
    const inputElement = this.#inputElement;
    const isHidden = inputElement.type === "password";
    if (isHidden) this.#showPassword();
    if (!isHidden) this.#hidePassword();
  }

  #showPassword() {
    const inputElement = this.#inputElement;
    const buttonElement = this.#buttonElement;
    inputElement.type = "text";
    buttonElement.setAttribute("aria-pressed", "true");
    buttonElement.textContent = "Ocultar senha";
  }

  #hidePassword() {
    const inputElement = this.#inputElement;
    const buttonElement = this.#buttonElement;
    inputElement.type = "password";
    buttonElement.setAttribute("aria-pressed", "false");
    buttonElement.textContent = "Mostrar senha";
  }
}

class PhoneMaskBinding {
  #inputElement;

  constructor(inputElement) {
    this.#inputElement = inputElement;
  }

  static standard() {
    const inputElement = document.getElementById("phone");
    return new PhoneMaskBinding(inputElement);
  }

  attach() {
    const inputElement = this.#inputElement;
    inputElement.addEventListener("input", () => this.#applyMask());
  }

  #applyMask() {
    const inputElement = this.#inputElement;
    const currentValue = inputElement.value;
    const caretPosition = inputElement.selectionStart || 0;
    const digitCount = BrazilianPhoneNumberFormatter.countDigitsBefore(currentValue, caretPosition);
    const formattedValue = BrazilianPhoneNumberFormatter.format(currentValue);
    if (formattedValue === currentValue) return;
    inputElement.value = formattedValue;
    const newCaretPosition = BrazilianPhoneNumberFormatter.caretPositionAfterDigits(formattedValue, digitCount);
    inputElement.setSelectionRange(newCaretPosition, newCaretPosition);
  }
}

class SubmitButton {
  #buttonElement;
  #originalLabel;

  constructor(buttonElement, originalLabel) {
    this.#buttonElement = buttonElement;
    this.#originalLabel = originalLabel;
  }

  static standard() {
    const buttonElement = document.getElementById("submit-button");
    return new SubmitButton(buttonElement, buttonElement.textContent);
  }

  showSending() {
    const buttonElement = this.#buttonElement;
    buttonElement.disabled = true;
    buttonElement.textContent = "Enviando…";
  }

  showReady() {
    const buttonElement = this.#buttonElement;
    const originalLabel = this.#originalLabel;
    buttonElement.disabled = false;
    buttonElement.textContent = originalLabel;
  }
}

class SubmissionState {
  #isInProgress;
  #submissionTokenValue;

  constructor() {
    this.#isInProgress = false;
    this.#submissionTokenValue = SubmissionState.#newTokenValue();
  }

  static #newTokenValue() {
    return crypto.randomUUID();
  }

  tryBegin() {
    if (this.#isInProgress) return false;
    this.#isInProgress = true;
    return true;
  }

  finishAfterError() {
    this.#isInProgress = false;
  }

  finishAfterSuccess() {
    this.#isInProgress = false;
    this.#submissionTokenValue = SubmissionState.#newTokenValue();
  }

  currentTokenValue() {
    return this.#submissionTokenValue;
  }
}

class SubmissionControl {
  #submitButton;
  #submissionState;

  constructor(submitButton, submissionState) {
    this.#submitButton = submitButton;
    this.#submissionState = submissionState;
  }

  static standard() {
    const submitButton = SubmitButton.standard();
    const submissionState = new SubmissionState();
    return new SubmissionControl(submitButton, submissionState);
  }

  tryBegin() {
    const submissionState = this.#submissionState;
    if (!submissionState.tryBegin()) return false;
    const submitButton = this.#submitButton;
    submitButton.showSending();
    return true;
  }

  finishAfterError() {
    const submissionState = this.#submissionState;
    const submitButton = this.#submitButton;
    submissionState.finishAfterError();
    submitButton.showReady();
  }

  finishAfterSuccess() {
    const submissionState = this.#submissionState;
    const submitButton = this.#submitButton;
    submissionState.finishAfterSuccess();
    submitButton.showReady();
  }

  currentTokenValue() {
    const submissionState = this.#submissionState;
    return submissionState.currentTokenValue();
  }
}

class FormSubmission {
  #applicationService;
  #submissionControl;

  constructor(applicationService, submissionControl) {
    this.#applicationService = applicationService;
    this.#submissionControl = submissionControl;
  }

  tryBegin() {
    const submissionControl = this.#submissionControl;
    return submissionControl.tryBegin();
  }

  finishAfterError() {
    const submissionControl = this.#submissionControl;
    submissionControl.finishAfterError();
  }

  finishAfterSuccess() {
    const submissionControl = this.#submissionControl;
    submissionControl.finishAfterSuccess();
  }

  currentTokenValue() {
    const submissionControl = this.#submissionControl;
    return submissionControl.currentTokenValue();
  }

  submit(values, submissionTokenValue) {
    const applicationService = this.#applicationService;
    return applicationService.submit(values, submissionTokenValue);
  }

  validateSingleField(fieldName, values) {
    const applicationService = this.#applicationService;
    return applicationService.validateSingleField(fieldName, values);
  }

  assessPasswordStrength(passwordValue) {
    const applicationService = this.#applicationService;
    return applicationService.assessPasswordStrength(passwordValue);
  }
}

class SingleFieldErrorPresenter {
  #fields;
  #feedback;

  constructor(fields, feedback) {
    this.#fields = fields;
    this.#feedback = feedback;
  }

  presentError(fieldName, message) {
    const fields = this.#fields;
    fields.showError(fieldName, message);
    const feedback = this.#feedback;
    if (feedback !== null) feedback.announce(message);
  }
}

class AccessibleForm {
  #fields;
  #feedback;
  #submission;
  #passwordStrengthMeter;

  constructor(fields, feedback, submission, passwordStrengthMeter) {
    this.#fields = fields;
    this.#feedback = feedback;
    this.#submission = submission;
    this.#passwordStrengthMeter = passwordStrengthMeter;
  }

  handleSubmission(event) {
    event.preventDefault();
    const submission = this.#submission;
    if (!submission.tryBegin()) return;
    const fields = this.#fields;
    const values = fields.collectValues();
    const submissionTokenValue = submission.currentTokenValue();
    setTimeout(() => this.#completeSubmission(values, submissionTokenValue), 500);
  }

  handleBlur(fieldName) {
    const fields = this.#fields;
    if (!fields.fieldHasValue(fieldName) && !fields.fieldIsInvalid(fieldName)) return;
    this.#validateSingleField(fieldName, true);
  }

  handleInput(fieldName) {
    const fields = this.#fields;
    if (fieldName === "password") this.#updatePasswordStrength();
    if (fieldName === "password" && fields.fieldIsInvalid("password-confirmation")) this.#validateSingleField("password-confirmation", false);
    if (fields.fieldIsInvalid(fieldName)) this.#validateSingleField(fieldName, false);
  }

  presentError(fieldName, message) {
    const fields = this.#fields;
    const feedback = this.#feedback;
    fields.showError(fieldName, message);
    feedback.addErrorLink(fieldName, message, (name) => fields.focusField(name));
  }

  presentErrors(errors) {
    const fields = this.#fields;
    const feedback = this.#feedback;
    fields.clearAll();
    feedback.prepareForPresentation();
    errors.reportCountTo(feedback);
    errors.presentUsing(this);
    feedback.announceErrorsPresent();
    const submission = this.#submission;
    submission.finishAfterError();
  }

  presentSuccess(protocol, wasAlreadySubmitted) {
    const fields = this.#fields;
    const feedback = this.#feedback;
    fields.clearAll();
    fields.resetForm();
    feedback.prepareForPresentation();
    feedback.showSuccess(protocol, wasAlreadySubmitted);
    const passwordStrengthMeter = this.#passwordStrengthMeter;
    passwordStrengthMeter.reset();
    const submission = this.#submission;
    submission.finishAfterSuccess();
  }

  #completeSubmission(values, submissionTokenValue) {
    const submission = this.#submission;
    const result = submission.submit(values, submissionTokenValue);
    result.presentTo(this);
  }

  #validateSingleField(fieldName, shouldAnnounce) {
    const fields = this.#fields;
    const submission = this.#submission;
    fields.clearField(fieldName);
    const values = fields.collectValues();
    const errors = submission.validateSingleField(fieldName, values);
    const feedback = shouldAnnounce ? this.#feedback : null;
    const presenter = new SingleFieldErrorPresenter(fields, feedback);
    errors.presentUsing(presenter);
  }

  #updatePasswordStrength() {
    const fields = this.#fields;
    const submission = this.#submission;
    const values = fields.collectValues();
    const strength = submission.assessPasswordStrength(values.password);
    const passwordStrengthMeter = this.#passwordStrengthMeter;
    strength.announceTo(passwordStrengthMeter);
  }
}

const formElement = document.getElementById("form");
const repository = new InMemoryServiceRequestRepository();
const clock = new SystemClock();
const identityGenerator = new RandomIdentityGenerator();
const factory = new ServiceRequestFactory(clock, identityGenerator);
const applicationService = new SubmitServiceRequest(repository, factory);
const fields = FormFields.standard(formElement);
const feedback = FormFeedback.standard();
const submissionControl = SubmissionControl.standard();
const submission = new FormSubmission(applicationService, submissionControl);
const passwordStrengthMeter = PasswordStrengthMeter.standard();
const accessibleForm = new AccessibleForm(fields, feedback, submission, passwordStrengthMeter);
const phoneMaskBinding = PhoneMaskBinding.standard();
phoneMaskBinding.attach();
const passwordToggle = PasswordVisibilityToggle.fromDocument("password-toggle", "password");
passwordToggle.attach();
const confirmationToggle = PasswordVisibilityToggle.fromDocument("password-confirmation-toggle", "password-confirmation");
confirmationToggle.attach();
fields.attachListeners(accessibleForm);
formElement.addEventListener("submit", (event) => accessibleForm.handleSubmission(event));
