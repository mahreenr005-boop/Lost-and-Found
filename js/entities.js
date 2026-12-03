// Owner: Person A

// Main report class used by both lost and found reports
class ItemReport {
  constructor(details) {
    this.reportNumber = details.reportNumber;
    this.type = details.type;
    this.category = details.category;
    this.description = details.description;
    this.colour = details.colour;
    this.brand = details.brand;
    this.location = details.location;
    this.approxDateTime = details.approxDateTime;
    this.status = details.status;
    this.submittedBy = details.submittedBy;

    // Blank details are saved as "" so they count as unknown
    if (this.colour === undefined) {
      this.colour = "";
    }
    if (this.brand === undefined) {
      this.brand = "";
    }
    if (this.location === undefined) {
      this.location = "";
    }
    if (this.approxDateTime === undefined) {
      this.approxDateTime = "";
    }
  }
}

// Lost reports are active as soon as they are submitted
class LostItemReport extends ItemReport {
  constructor(details) {
    super(details);
    this.type = "lost";
    if (this.reportNumber === undefined) {
      this.reportNumber = Storage.nextId("L");
    }
    if (this.status === undefined) {
      this.status = "Active";
    }
  }
}

// Found reports stay pending until staff have the item
class FoundItemReport extends ItemReport {
  constructor(details) {
    super(details);
    this.type = "found";
    if (this.reportNumber === undefined) {
      this.reportNumber = Storage.nextId("F");
    }
    if (this.status === undefined) {
      this.status = "Pending Handover";
    }
    this.receipt = details.receipt;
    if (this.receipt === undefined) {
      this.receipt = null;
    }
  }
}

// Used to store a lost and found report that look similar
class PotentialMatch {
  constructor(lost, found) {
    this.matchId = Storage.nextId("M");
    this.lostReportNumber = lost.reportNumber;
    this.foundReportNumber = found.reportNumber;
    this.matchedAttributes = [];
    this.unknownAttributes = [];
    this.status = "Pending";
    this.dateCreated = new Date().toISOString();
  }

  // Used to create a new match, same as create(lost, found) in our sequence diagram
  static create(lost, found) {
    return new PotentialMatch(lost, found);
  }

  // Used to count how many details matched
  supportingMatchCount() {
    return this.matchedAttributes.length;
  }
}

// Used to store the message sent to the user when a match is found
class Notification {
  constructor(userId, matchId, message) {
    this.notificationId = Storage.nextId("N");
    this.userId = userId;
    this.matchId = matchId;
    this.message = message;
    this.dateSent = new Date().toISOString();
    this.isRead = false;
  }
}
