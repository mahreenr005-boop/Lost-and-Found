// Owner: Person A
// Entity classes, named after Design Class Diagram 1.
// Shared data shapes (please don't rename these fields):
// Report: {reportNumber, type ("lost"/"found"), category, description, colour, brand,
//          location, approxDateTime, status, submittedBy}
// PotentialMatch: {matchId, lostReportNumber, foundReportNumber, matchedAttributes,
//                  unknownAttributes, status: "Pending", dateCreated}
// Notification: {notificationId, userId, matchId, message, dateSent, isRead}

class ItemReport {
  // TODO: constructor with the shared Report fields
}

class LostItemReport extends ItemReport {
  // TODO: type = "lost", status starts as "Active"
}

class FoundItemReport extends ItemReport {
  // TODO: type = "found", status "Pending Handover" or "Active"
}

class PotentialMatch {
  // TODO: constructor(lost, found) -> status "Pending"
  // TODO: supportingMatchCount(): number of matchedAttributes
}

class Notification {
  // TODO: constructor with the shared Notification fields, isRead = false
}
