// Owner: Person B
// Page script for found-items.html (public details only).

const foundItemList = document.getElementById("foundItemList");

// Shows "Not specified" when a detail was left blank
const orUnknown = (value) => {
  if (value === "") {
    return "Not specified";
  } else {
    return value;
  }
};

const formatDate = (dateTime) => {
  if (dateTime === "") {
    return "Not specified";
  } else {
    return new Date(dateTime).toLocaleString();
  }
};

const items = ReportDataAccess.findAllActiveFound();

if (items.length === 0) {
  foundItemList.textContent = "No found items right now.";
}

items.forEach((item) => {
  const card = document.createElement("div");
  card.className = "card item";

  const title = document.createElement("h3");
  title.textContent = item.category;

  const description = document.createElement("p");
  description.className = "item-description";
  description.textContent = item.description;

  const details = document.createElement("p");
  details.className = "item-details";
  details.textContent =
    "Report " + item.reportNumber +
    " | Colour: " + orUnknown(item.colour) +
    " | Brand: " + orUnknown(item.brand) +
    " | Location: " + orUnknown(item.location) +
    " | Found: " + formatDate(item.approxDateTime);

  card.append(title, description, details);
  foundItemList.append(card);
});
