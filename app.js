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
    inputElement.toggleAttribute("aria-invalid", false);
  }

  showError(message) {
    const errorElement = this.#errorElement;
    errorElement.textContent = message;
    const inputElement = this.#inputElement;
    inputElement.toggleAttribute("aria-invalid", true);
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

  showErrorIfMatches(fieldName, message) {
    if (fieldName !== this.#name) return;
    const formField = this.#formField;
    formField.showError(message);
  }
}

class FormFields {
  #namedFields;

  constructor(namedFields) {
    this.#namedFields = namedFields;
  }

  static standard() {
    return new FormFields([
      NamedFormField.fromDocument("name"),
      NamedFormField.fromDocument("email"),
      NamedFormField.fromDocument("service"),
      NamedFormField.fromDocument("message")
    ]);
  }

  clearAll() {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.clear();
  }

  showError(fieldName, message) {
    const namedFields = this.#namedFields;
    for (const namedField of namedFields) namedField.showErrorIfMatches(fieldName, message);
  }
}

class ErrorSummaryItem {
  #fieldName;
  #message;

  constructor(fieldName, message) {
    this.#fieldName = fieldName;
    this.#message = message;
  }

  appendTo(listElement) {
    const listItem = document.createElement("li");
    const link = document.createElement("a");
    const fieldName = this.#fieldName;
    const message = this.#message;
    link.href = "#" + fieldName;
    link.textContent = message;
    listItem.appendChild(link);
    listElement.appendChild(listItem);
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

  showAndFocus() {
    const summaryElement = this.#summaryElement;
    summaryElement.hidden = false;
    summaryElement.focus();
  }

  addError(fieldName, message) {
    const item = new ErrorSummaryItem(fieldName, message);
    const listElement = this.#listElement;
    item.appendTo(listElement);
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

  show() {
    const element = this.#element;
    element.textContent = "Request sent (demo only - nothing was actually submitted).";
  }
}

class FormFeedback {
  #errorSummary;
  #successMessage;

  constructor(errorSummary, successMessage) {
    this.#errorSummary = errorSummary;
    this.#successMessage = successMessage;
  }

  static standard() {
    const summaryElement = document.getElementById("error-summary");
    const listElement = document.getElementById("error-list");
    const errorSummary = new ErrorSummary(summaryElement, listElement);
    const successElement = document.getElementById("success");
    const successMessage = new SuccessMessage(successElement);
    return new FormFeedback(errorSummary, successMessage);
  }

  prepareForPresentation() {
    const errorSummary = this.#errorSummary;
    errorSummary.clear();
    errorSummary.hide();
    const successMessage = this.#successMessage;
    successMessage.clear();
  }

  addErrorLink(fieldName, message) {
    const errorSummary = this.#errorSummary;
    errorSummary.addError(fieldName, message);
  }

  announceNoErrors() {
    const errorSummary = this.#errorSummary;
    errorSummary.hide();
    const successMessage = this.#successMessage;
    successMessage.show();
  }

  announceErrorsPresent() {
    const errorSummary = this.#errorSummary;
    errorSummary.showAndFocus();
  }
}

class AccessibleForm {
  #fields;
  #feedback;

  constructor(fields, feedback) {
    this.#fields = fields;
    this.#feedback = feedback;
  }

  handleSubmission(event) {
    event.preventDefault();
    const formElement = event.target;
    const formData = new FormData(formElement);
    const entries = formData.entries();
    const values = Object.fromEntries(entries);
    const application = Application.fromSubmittedValues(values);
    const errors = application.validate();
    this.present(errors);
  }

  present(errors) {
    const fields = this.#fields;
    const feedback = this.#feedback;
    fields.clearAll();
    feedback.prepareForPresentation();
    errors.presentUsing(this);
    errors.reportOutcomeTo(feedback);
  }

  presentError(fieldName, message) {
    const fields = this.#fields;
    const feedback = this.#feedback;
    fields.showError(fieldName, message);
    feedback.addErrorLink(fieldName, message);
  }
}

const fields = FormFields.standard();
const feedback = FormFeedback.standard();
const accessibleForm = new AccessibleForm(fields, feedback);

function handleSubmission(event) {
  accessibleForm.handleSubmission(event);
}

const formElement = document.getElementById("form");
formElement.addEventListener("submit", handleSubmission);
