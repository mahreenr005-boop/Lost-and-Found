// Owner: Person B
// Page script for index.html (the lost item form).
// On submit: build ONE details object and call ReportController.submitLostReport(user, details)

const form = document.getElementById("lostItemForm");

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

  console.log(details); // temporary, just allows us to check the values in the browser console
});
