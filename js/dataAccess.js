// Owner: Person A

// Used to update an item if it already exists, or add it if it is new
function saveInList(key, item, idField) {
  const list = Storage.load(key);
  let found = false;

  for (let i = 0; i < list.length; i++) {
    if (list[i][idField] === item[idField]) {
      list[i] = item;
      found = true;
    }
  }

  if (found === false) {
    list.push(item);
  }
  Storage.save(key, list);
}

const ReportDataAccess = {
  save(report) {
    saveInList(Storage.KEYS.reports, report, "reportNumber");
  },

  findByNumber(reportNumber) {
    const reports = Storage.load(Storage.KEYS.reports);
    for (let i = 0; i < reports.length; i++) {
      if (reports[i].reportNumber === reportNumber) {
        return reports[i];
      }
    }
    return null;
  },

  // Used to get active found items in the same category
  findActiveFound(org, category) {
    const reports = Storage.load(Storage.KEYS.reports);
    const results = [];
    for (let i = 0; i < reports.length; i++) {
      const r = reports[i];
      if (r.type === "found" && r.status === "Active" &&
          r.category.toLowerCase() === category.toLowerCase()) {
        results.push(r);
      }
    }
    return results;
  },

  // Used to get all active found items for the found items page
  findAllActiveFound() {
    const reports = Storage.load(Storage.KEYS.reports);
    const results = [];
    for (let i = 0; i < reports.length; i++) {
      if (reports[i].type === "found" && reports[i].status === "Active") {
        results.push(reports[i]);
      }
    }
    return results;
  },

  // Used to get all lost reports made by one user
  findByOwner(userId) {
    const reports = Storage.load(Storage.KEYS.reports);
    const results = [];
    for (let i = 0; i < reports.length; i++) {
      if (reports[i].type === "lost" && reports[i].submittedBy === userId) {
        results.push(reports[i]);
      }
    }
    return results;
  }
};

const MatchDataAccess = {
  save(match) {
    saveInList(Storage.KEYS.matches, match, "matchId");
  },

  // Used to check if two reports were already matched before
  exists(lost, found) {
    const matches = Storage.load(Storage.KEYS.matches);
    for (let i = 0; i < matches.length; i++) {
      if (matches[i].lostReportNumber === lost.reportNumber &&
          matches[i].foundReportNumber === found.reportNumber) {
        return true;
      }
    }
    return false;
  },

  findById(matchId) {
    const matches = Storage.load(Storage.KEYS.matches);
    for (let i = 0; i < matches.length; i++) {
      if (matches[i].matchId === matchId) {
        return matches[i];
      }
    }
    return null;
  },

  findPending() {
    const matches = Storage.load(Storage.KEYS.matches);
    const results = [];
    for (let i = 0; i < matches.length; i++) {
      if (matches[i].status === "Pending") {
        results.push(matches[i]);
      }
    }
    return results;
  }
};

const NotificationDataAccess = {
  save(notification) {
    saveInList(Storage.KEYS.notifications, notification, "notificationId");
  },

  // Used to get a user's notifications, newest first
  findByRecipient(userId) {
    const notifications = Storage.load(Storage.KEYS.notifications);
    const results = [];
    // Goes backwards because the newest ones are saved last
    for (let i = notifications.length - 1; i >= 0; i--) {
      if (notifications[i].userId === userId) {
        results.push(notifications[i]);
      }
    }
    return results;
  }
};

const AccountDataAccess = {
  findById(userId) {
    const users = Storage.load(Storage.KEYS.users);
    for (let i = 0; i < users.length; i++) {
      if (users[i].userId === userId) {
        return users[i];
      }
    }
    return null;
  },

  // Used to get the logged in user
  getCurrentUser() {
    return this.findById(CURRENT_USER_ID);
  }
};
