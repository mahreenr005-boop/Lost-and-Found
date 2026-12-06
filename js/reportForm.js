// Owner: Person B
// Page script for index.html (the lost item form).
// On submit: build ONE details object and call ReportController.submitLostReport(user, details)

const form = document.getElementById("lostItemForm");
const formMessage = document.getElementById("formMessage");

// Shows (or clears) an error under one field
const showError = (field, text) => {
  const box = document.getElementById(field + "Error");
  if (box) { box.textContent = text; }
  form[field].classList.toggle("invalid", text !== "");
};

const clearMessage = () => {
  formMessage.textContent = "";
  formMessage.className = "";
};

// Shows the confirmation (sequence diagram: showConfirmation(reportNo))
const showConfirmation = (result) => {
  formMessage.className = "success-message";
  formMessage.textContent = "";

  const title = document.createElement("strong");
  title.textContent = "Got it! Your report " + result.report.reportNumber + " is saved.";
  formMessage.append(title);

  const text = document.createElement("p");
  if (result.matches.length > 0) {
    text.textContent = "Good news, something might be yours! We found " + result.matches.length +
      " possible match" + (result.matches.length > 1 ? "es" : "") + ".";
    const link = document.createElement("a");
    link.href = "notifications.html";
    link.className = "inline-link";
    link.textContent = " Take a look";
    text.append(link);
  } else {
    text.textContent = "Nothing matches just yet, but your report is safely saved.";
  }
  formMessage.append(text);
  formMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stops the page from reloading

  // Field names match the shared Report shape
  const details = {
    category: form.category.value,
    description: form.description.value.trim(),
    colour: form.colour.value,
    brand: form.brand.value.trim(),
    location: form.location.value,
    approxDateTime: form.approxDateTime.value
  };

  // Clear anything left over from the last attempt
  ["category", "description", "approxDateTime"].forEach((f) => showError(f, ""));
  clearMessage();

  // The controller validates (FR3) and returns errors instead of throwing
  const user = AccountDataAccess.getCurrentUser();
  const result = ReportController.submitLostReport(user, details);

  if (!result.success) {
    ["category", "description", "approxDateTime"].forEach((f) => {
      if (result.errors[f]) { showError(f, result.errors[f]); }
    });
    formMessage.className = "error-message";
    formMessage.textContent = result.errors.user || "Almost there! Just fix the highlighted fields.";
    const firstBad = form.querySelector(".invalid");
    if (firstBad) { firstBad.focus(); }
    return;
  }

  form.reset(); // clears the form
  showConfirmation(result);
});
