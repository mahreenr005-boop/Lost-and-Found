// Owner: Person B
// Page script for notifications.html.
// Lists the current user's notifications (newest first) with the possible-match details.

const notificationList = document.getElementById("notificationList");

const ATTRIBUTE_LABELS = { brand: "brand", colour: "colour", location: "location", dateTime: "date/time" };

// Turns ["brand","colour"] into "brand, colour"
const listLabels = (names) => names.map((n) => ATTRIBUTE_LABELS[n] || n).join(", ");

const currentUser = AccountDataAccess.getCurrentUser();
const notifications = NotificationDataAccess.findByRecipient(currentUser.userId);

if (notifications.length === 0) {
  const empty = document.createElement("li");
  empty.className = "empty-message";
  empty.textContent = "No notifications yet. Report a lost item and we'll tell you when a match is found.";
  notificationList.append(empty);
}

notifications.forEach((notification) => {
  const item = document.createElement("li");
  item.className = "notification";
  if (notification.isRead === false) { item.classList.add("unread"); }

  const head = document.createElement("div");
  head.className = "notification-head";
  const message = document.createElement("span");
  message.className = "notification-message";
  message.textContent = notification.message;
  const badge = document.createElement("span");
  badge.className = "badge " + (notification.isRead ? "badge-read" : "badge-unread");
  badge.textContent = notification.isRead ? "Read" : "New";
  head.append(message, badge);
  item.append(head);

  // Details of the possible match (what matched, which found item)
  const match = MatchDataAccess.findById(notification.matchId);
  if (match !== null) {
    const found = ReportDataAccess.findByNumber(match.foundReportNumber);
    const lost = ReportDataAccess.findByNumber(match.lostReportNumber);
    const detail = document.createElement("p");
    detail.className = "notification-detail";
    let text = "Your report " + match.lostReportNumber +
      (lost ? " (" + lost.category + ")" : "") +
      " may match found item " + match.foundReportNumber +
      (found ? " (" + found.category + " found at " + (found.location || "an unknown location") + ")" : "") + ". ";
    text += "Matching details: " + listLabels(match.matchedAttributes) + ".";
    if (match.unknownAttributes.length > 0) {
      text += " Not enough information to compare: " + listLabels(match.unknownAttributes) + ".";
    }
    detail.textContent = text;
    item.append(detail);
  }

  const meta = document.createElement("p");
  meta.className = "meta";
  let metaText = new Date(notification.dateSent).toLocaleString();
  if (notification.deliveredTo) { metaText += " | Simulated email sent to " + notification.deliveredTo; }
  meta.textContent = metaText;
  item.append(meta);

  const actions = document.createElement("div");
  actions.className = "actions";
  const view = document.createElement("a");
  view.href = "found-items.html";
  view.className = "link-btn";
  view.textContent = "Browse found items";
  actions.append(view);

  if (notification.isRead === false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mark-read-btn";
    button.textContent = "Mark as read";
    button.addEventListener("click", () => {
      notification.isRead = true;
      NotificationDataAccess.save(notification);
      item.classList.remove("unread");
      badge.className = "badge badge-read";
      badge.textContent = "Read";
      button.remove();
    });
    actions.append(button);
  }
  item.append(actions);
  notificationList.append(item);
});
