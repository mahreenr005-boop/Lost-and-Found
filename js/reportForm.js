// Owner: Person B
// Page script for index.html (the lost item form).
// On submit: build ONE details object and call ReportController.submitLostReport(user, details)

const form = document.getElementById("lostItemForm");
const formMessage = document.getElementById("formMessage");

// Shows an error under one field
const showError = (field, text) => {
  document.getElementById(field + "Error").textContent = text;
  form[field].classList.toggle("invalid", text !== "");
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
  showError("category", "");
  showError("description", "");
  formMessage.textContent = "";
  formMessage.className = "";

  // Check the required fields
  let isValid = true;

  if (details.category === "") {
    showError("category", "Choose a category.");
    isValid = false;
  }
  
  if (details.description === "") {
    showError("description", "Describe the item.");
    isValid = false;
  }

  // Show the error message
  if (!isValid) {
    formMessage.textContent = "Please fill in the required fields.";
    formMessage.className = "error-message";
    return;
  }

  // Hand the report over to the controller
  const user = AccountDataAccess.getCurrentUser();
  ReportController.submitLostReport(user, details);

  form.reset(); // clears the form
  formMessage.textContent = "Lost item reported! We'll notify you if a possible match is found.";
  formMessage.className = "success-message";

});
