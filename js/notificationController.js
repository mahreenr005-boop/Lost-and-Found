// Owner: Person D
// NotificationController: follows the sequence diagram.
// Real delivery (email/SMS) is SIMULATED: the notification is saved, and sendToContact
// only records which contact the message "would be" sent to.

const NotificationController = {
  // Builds the text shown to the user, e.g. "Possible match found for your lost wallet"
  buildMessage(lostReport) {
    const item = (lostReport.category || "item").toLowerCase();
    return "Possible match found for your lost " + item;
  },

  // Called by MatchController.runMatching with the saved PotentialMatch: notifyPotentialMatch(match).
  // Notifies the user who submitted the LOST report (FR7).
  notifyPotentialMatch(match) {
    const lost = ReportDataAccess.findByNumber(match.lostReportNumber);
    if (lost === null) {
      throw new Error("notifyPotentialMatch: lost report " + match.lostReportNumber + " not found.");
    }
    const notification = new Notification(lost.submittedBy, match.matchId, this.buildMessage(lost));
    NotificationDataAccess.save(notification);

    const user = AccountDataAccess.findById(lost.submittedBy);
    this.sendToContact(user, notification);
    return notification;
  },

  // SIMULATED: no real email is sent. We only record who it would have gone to.
  sendToContact(user, notification) {
    if (user === null || user === undefined) { return ""; }
    notification.deliveredTo = user.email;       // shown on the notifications page
    NotificationDataAccess.save(notification);
    return "Simulated email sent to " + user.email;
  }
};
