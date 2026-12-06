/*
 * notificationController.js  (Person D)
 * Creates the "Possible match found" notification for the user who lost the item.
 * Real delivery (email/SMS/push) is SIMULATED: the notification is only saved,
 * and the Notifications page (notifications.html) reads it back.
 *
 * Depends on: NotificationDataAccess.save(notification) - dataAccess.js (Person A)
 *
 * Called by MatchController.runMatching right after it creates a PotentialMatch:
 *   NotificationController.notifyPotentialMatch(potentialMatch, lostReport)
 */
var NotificationController = {

  generateNotificationId: function () {
    var rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return 'N-' + Date.now().toString(36).toUpperCase() + '-' + rand;
  },

  /** Builds the text shown to the user, e.g. "Possible match found for your lost wallet". */
  buildMessage: function (lostReport) {
    var item = (lostReport.category || lostReport.description || 'item').toLowerCase();
    return 'Possible match found for your lost ' + item;
  },

  /**
   * Saves and returns a Notification:
   * { notificationId, userId, matchId, message, dateSent, isRead }
   */
  notifyPotentialMatch: function (potentialMatch, lostReport) {
    if (!potentialMatch || !potentialMatch.matchId) {
      throw new Error('notifyPotentialMatch: a PotentialMatch with a matchId is required.');
    }
    if (!lostReport || !lostReport.submittedBy) {
      throw new Error('notifyPotentialMatch: the lost report (with submittedBy) is required.');
    }

    var notification = {
      notificationId: this.generateNotificationId(),
      userId: lostReport.submittedBy,
      matchId: potentialMatch.matchId,
      message: this.buildMessage(lostReport),
      dateSent: new Date().toISOString(),
      isRead: false
    };

    NotificationDataAccess.save(notification);
    return notification;
  }
};
