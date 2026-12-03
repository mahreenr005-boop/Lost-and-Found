// Owner: Person C
// MatchController: follows the sequence diagram.
// Rule: same category AND at least 2 of brand / colour / location / date (within 24h).
// A blank detail = unknown = does NOT count as a match.

const MatchController = {
  // Used to compare a lost report with each candidate found report.
  // Returns the list of NEW potential matches that were created.
  runMatching(report, candidates) {
    const newMatches = [];

    for (let i = 0; i < candidates.length; i++) {
      const found = candidates[i];

      // Only Active found items can be matched (Pending Handover items cannot)
      if (found.type !== "found" || found.status !== "Active") {
        continue;
      }

      // The category must be the same
      if (String(found.category).toLowerCase() !== String(report.category).toLowerCase()) {
        continue;
      }

      // Do not create a second match for a pair that was already matched
      if (MatchDataAccess.exists(report, found)) {
        continue;
      }

      // Create the potential match and record which details matched or are unknown
      const match = PotentialMatch.create(report, found);
      this.checkDetail(match, "brand", report.brand, found.brand, this.compareBrand(report, found));
      this.checkDetail(match, "colour", report.colour, found.colour, this.compareColour(report, found));
      this.checkDetail(match, "location", report.location, found.location, this.compareLocation(report, found));
      this.checkDetail(match, "dateTime", report.approxDateTime, found.approxDateTime, this.compareDateTime(report, found));

      if (MatchingRule.isSufficientlySimilar(match)) {
        MatchDataAccess.save(match);
        NotificationController.notifyPotentialMatch(match);
        newMatches.push(match);
      }
    }

    return newMatches;
  },

  // Used to put one detail into matchedAttributes or unknownAttributes
  checkDetail(match, name, lostValue, foundValue, isSame) {
    if (this.isBlank(lostValue) || this.isBlank(foundValue)) {
      match.unknownAttributes.push(name);
    } else if (isSame) {
      match.matchedAttributes.push(name);
    }
  },

  isBlank(value) {
    return value === undefined || value === null || String(value).trim() === "";
  },

  // Same text, ignoring capitals and extra spaces. Blank is never a match.
  sameText(a, b) {
    if (this.isBlank(a) || this.isBlank(b)) {
      return false;
    }
    return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  },

  compareBrand(lost, found) {
    return this.sameText(lost.brand, found.brand);
  },

  compareColour(lost, found) {
    return this.sameText(lost.colour, found.colour);
  },

  compareLocation(lost, found) {
    return this.sameText(lost.location, found.location);
  },

  // Within MatchingRule.dateToleranceHours of each other. Blank is never a match.
  compareDateTime(lost, found) {
    if (this.isBlank(lost.approxDateTime) || this.isBlank(found.approxDateTime)) {
      return false;
    }
    const lostTime = new Date(lost.approxDateTime).getTime();
    const foundTime = new Date(found.approxDateTime).getTime();
    if (isNaN(lostTime) || isNaN(foundTime)) {
      return false;
    }
    const hoursApart = Math.abs(lostTime - foundTime) / (1000 * 60 * 60);
    return hoursApart <= MatchingRule.dateToleranceHours;
  }
};
