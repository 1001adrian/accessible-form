function validateApplication(data) {
  const errors = {};
  if (!data.name || data.name.trim().length < 3) errors.name = "Enter your full name.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || "")) errors.email = "Enter a valid email address.";
  if (!data.service) errors.service = "Choose a service.";
  if (!data.message || data.message.trim().length < 10) errors.message = "Describe your request in at least 10 characters.";
  return errors;
}
if (typeof module !== "undefined") module.exports = { validateApplication };
