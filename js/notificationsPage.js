// Owner: Person B
// Page script for notifications.html.
// Lists the current user's notifications (newest first) and shows if each is unread or read

const notificationList = document.getElementById("notificationList");

const user = AccountDataAccess.getCurrentUser();
const notifications = NotificationDataAccess.findByRecipient(user.userId);

if (notifications.length === 0) {
  const empty = document.createElement("li");
  empty.className = "empty-message";
  empty.textContent = "No notifications yet.";
  notificationList.append(empty);
}

notifications.forEach((notification) => {
  const item = document.createElement("li");
  item.className = "notification";

  // Unread notifications get an extra class so the CSS can highlight them
  let status = "Read";
  if (notification.isRead === false) {
    item.classList.add("unread");
    status = "Unread";
  }

  const message = document.createElement("span");
  message.textContent = notification.message;

  const meta = document.createElement("span");
  meta.className = "meta";
  meta.textContent = new Date(notification.dateSent).toLocaleString() + " | " + status;

  item.append(message, meta);
  notificationList.append(item);
});
