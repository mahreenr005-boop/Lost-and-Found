// Owner: Person D
// ReportController: follows the sequence diagram.
// submitLostReport(user, details): validate -> save -> findCandidates -> runMatching
// Returns { success: true, report, matches } or { success: false, errors: { field: message } }
// (errors are returned, not thrown, so the form never needs try/catch)

const ReportController = {
  // Fields the user must fill in. A blank brand/colour/location/date is "unknown" for matching.
  REQUIRED_FIELDS: ["category", "description"],
  FIELD_LABELS: { category: "Category", description: "Description" },
  FIELD_MESSAGES: {
    category: "Pick a category so we know what to look for.",
    description: "Tell us a little about the item."
  },

  getUserId(user) {
    if (!user) { return ""; }
    return user.userId || "";
  },

  // Trims every detail to a string; missing values become ""
  normalizeDetails(details) {
    const keys = ["category", "description", "colour", "brand", "location", "approxDateTime"];
    const source = details || {};
    const clean = {};
    for (let i = 0; i < keys.length; i++) {
      const value = source[keys[i]];
      clean[keys[i]] = (value === undefined || value === null) ? "" : String(value).trim();
    }
    return clean;
  },

  // Returns { valid, errors }. Saves nothing.
  validate(user, details) {
    const errors = {};
    const clean = this.normalizeDetails(details);

    if (this.getUserId(user) === "") {
      errors.user = "Please sign in first so we know who to tell.";
    }
    for (let i = 0; i < this.REQUIRED_FIELDS.length; i++) {
      const field = this.REQUIRED_FIELDS[i];
      if (clean[field] === "") {
        errors[field] = this.FIELD_MESSAGES[field] || (this.FIELD_LABELS[field] + " is required.");
      }
    }
    if (clean.approxDateTime !== "" && isNaN(Date.parse(clean.approxDateTime))) {
      errors.approxDateTime = "That date and time doesn't look right. Mind checking it?";
    }
    return { valid: Object.keys(errors).length === 0, errors: errors };
  },

  // validate -> save -> findCandidates -> runMatching
  submitLostReport(user, details) {
    const check = this.validate(user, details);
    if (!check.valid) {
      return { success: false, errors: check.errors }; // nothing saved
    }

    const clean = this.normalizeDetails(details);
    // LostItemReport gives the report number (L-0001) and the Active status
    const report = new LostItemReport({
      category: clean.category,
      description: clean.description,
      colour: clean.colour,
      brand: clean.brand,
      location: clean.location,
      approxDateTime: clean.approxDateTime,
      submittedBy: this.getUserId(user)
    });
    ReportDataAccess.save(report);

    const candidates = this.findCandidates(report);

    // The report is already saved, so a matching problem must not lose it
    let matches = [];
    let matchingError = null;
    try {
      matches = MatchController.runMatching(report, candidates);
    } catch (err) {
      matchingError = err.message;
      console.error("runMatching failed:", err);
    }

    const result = { success: true, report: report, matches: matches };
    if (matchingError !== null) { result.matchingError = matchingError; }
    return result;
  },

  // Active found reports in the same category (the opposite type)
  findCandidates(report) {
    return ReportDataAccess.findActiveFound(null, report.category);
  }
};
