document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const errors = validateApplication(data);
  const list = document.getElementById("error-list");
  list.innerHTML = "";
  for (const field of ["name", "email", "service", "message"]) {
    document.getElementById(field + "-error").textContent = errors[field] || "";
    document.getElementById(field).toggleAttribute("aria-invalid", Boolean(errors[field]));
    if (errors[field]) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + field; a.textContent = errors[field];
      li.appendChild(a); list.appendChild(li);
    }
  }
  const summary = document.getElementById("error-summary");
  const hasErrors = Object.keys(errors).length > 0;
  summary.hidden = !hasErrors;
  document.getElementById("success").textContent =
    hasErrors ? "" : "Request sent (demo only - nothing was actually submitted).";
  if (hasErrors) summary.focus();
});
