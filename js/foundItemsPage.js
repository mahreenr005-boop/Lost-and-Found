// Owner: Person B
// Page script for found-items.html (public details only, FR8 + FR10).
// Serial numbers and unique markings (the "receipt") are never shown here.

const foundItemList = document.getElementById("foundItemList");
const filterText = document.getElementById("filterText");
const filterCategory = document.getElementById("filterCategory");
const resultCount = document.getElementById("resultCount");

const orUnknown = (value) => (value === "" || value === undefined ? "Not specified" : value);
const formatDate = (dateTime) => (dateTime === "" ? "Not specified" : new Date(dateTime).toLocaleString());

const allItems = ReportDataAccess.findAllActiveFound();

// Used to draw the list again whenever a filter changes
const render = () => {
  const words = filterText.value.trim().toLowerCase().split(/\s+/).filter((w) => w !== "");
  const category = filterCategory.value;

  const items = allItems.filter((item) => {
    if (category !== "" && item.category !== category) { return false; }
    // Search only the PUBLIC details
    const haystack = [item.category, item.description, item.colour, item.brand, item.location].join(" ").toLowerCase();
    return words.every((w) => haystack.indexOf(w) !== -1);
  });

  foundItemList.textContent = "";
  resultCount.textContent = "Showing " + items.length + " item" + (items.length === 1 ? "" : "s");

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "Nothing matches that search. Try fewer words or a different category.";
    foundItemList.append(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "card item";

    const head = document.createElement("div");
    head.className = "item-head";
    const title = document.createElement("h3");
    title.textContent = item.category;
    const ref = document.createElement("span");
    ref.className = "badge badge-ref";
    ref.textContent = item.reportNumber;
    head.append(title, ref);

    const description = document.createElement("p");
    description.className = "item-description";
    description.textContent = item.description;

    const chips = document.createElement("ul");
    chips.className = "chips";
    [["Colour", item.colour], ["Brand", item.brand], ["Found at", item.location], ["Found", item.approxDateTime === "" ? "" : formatDate(item.approxDateTime)]]
      .forEach((pair) => {
        const chip = document.createElement("li");
        chip.textContent = pair[0] + ": " + orUnknown(pair[1]);
        chips.append(chip);
      });

    const privacy = document.createElement("p");
    privacy.className = "privacy-note";
    privacy.textContent = "Staff keep a few private details back to confirm the real owner.";

    card.append(head, description, chips, privacy);
    foundItemList.append(card);
  });
};

filterText.addEventListener("input", render);
filterCategory.addEventListener("change", render);
render();
