// Owner: Person B
// Page script for my-reports.html (MyReportsPage, FR9): the user's own lost reports and status.

const reportList = document.getElementById("reportList");
const me = AccountDataAccess.getCurrentUser();
const myReports = ReportDataAccess.findByOwner(me.userId).reverse(); // newest first

const show = (value) => (value === "" || value === undefined ? "Not specified" : value);

if (myReports.length === 0) {
  const empty = document.createElement("p");
  empty.className = "empty-message";
  empty.textContent = "You haven't reported anything yet.";
  const link = document.createElement("a");
  link.href = "index.html";
  link.className = "inline-link";
  link.textContent = " Report a lost item";
  empty.append(link);
  reportList.append(empty);
}

myReports.forEach((report) => {
  const card = document.createElement("div");
  card.className = "card item";

  const head = document.createElement("div");
  head.className = "item-head";
  const title = document.createElement("h3");
  title.textContent = report.category + " (" + report.reportNumber + ")";
  const status = document.createElement("span");
  status.className = "badge status-" + report.status.toLowerCase().replace(/[^a-z]+/g, "-");
  status.textContent = report.status;
  head.append(title, status);

  const description = document.createElement("p");
  description.textContent = report.description;

  const details = document.createElement("p");
  details.className = "item-details";
  details.textContent = "Colour: " + show(report.colour) + " | Brand: " + show(report.brand) +
    " | Location: " + show(report.location);

  card.append(head, description, details);
  reportList.append(card);
});
