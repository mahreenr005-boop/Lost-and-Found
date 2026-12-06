/*
 * reportController.js  (Person D)
 * Boundary -> Control hand-off for the scenario "Report a lost item and get matched".
 *
 * Depends on (loaded earlier via <script> tags):
 *   ReportDataAccess.save(report)          - dataAccess.js (Person A)
 *   MatchController.runMatching(lostReport) - matchController.js (Person C)
 *
 * submitLostReport(user, details) returns a plain result object so the form
 * (reportForm.js, Person B) never has to catch exceptions:
 *   success: { success: true,  report: {...}, matches: [PotentialMatch, ...] }
 *   failure: { success: false, errors: { fieldName: "message", ... } }
 */
var ReportController = {

  // Fields the user MUST fill in. Brand, colour, location and date/time may be
  // left blank: a blank detail is treated as "unknown" by the matching rule.
  REQUIRED_FIELDS: ['category', 'description'],

  FIELD_LABELS: {
    category: 'Category',
    description: 'Description'
  },

  /** Returns the user's id, or '' if there is no usable user. */
  getUserId: function (user) {
    if (!user) { return ''; }
    return user.userId || user.id || '';
  },

  /** Trim every detail to a string; missing values become ''. */
  normalizeDetails: function (details) {
    var clean = {};
    var keys = ['category', 'description', 'colour', 'brand', 'location', 'approxDateTime'];
    var source = details || {};
    for (var i = 0; i < keys.length; i++) {
      var value = source[keys[i]];
      clean[keys[i]] = (value === undefined || value === null) ? '' : String(value).trim();
    }
    return clean;
  },

  /** Returns { valid: boolean, errors: { field: message } }. Saves nothing. */
  validate: function (user, details) {
    var errors = {};
    var clean = this.normalizeDetails(details);

    if (!this.getUserId(user)) {
      errors.user = 'You must be signed in to submit a report.';
    }

    for (var i = 0; i < this.REQUIRED_FIELDS.length; i++) {
      var field = this.REQUIRED_FIELDS[i];
      if (clean[field] === '') {
        errors[field] = (this.FIELD_LABELS[field] || field) + ' is required.';
      }
    }

    if (clean.approxDateTime !== '' && isNaN(Date.parse(clean.approxDateTime))) {
      errors.approxDateTime = 'Date/time is not a valid date.';
    }

    return { valid: Object.keys(errors).length === 0, errors: errors };
  },

  /** Unique-enough id for a prototype, e.g. "L-LK3F9A2-X7Q". */
  generateReportNumber: function () {
    var rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return 'L-' + Date.now().toString(36).toUpperCase() + '-' + rand;
  },

  /**
   * validate -> save -> runMatching.
   * A new lost report is Active straight away (no handover step for lost items).
   */
  submitLostReport: function (user, details) {
    var check = this.validate(user, details);
    if (!check.valid) {
      return { success: false, errors: check.errors };   // nothing saved
    }

    var clean = this.normalizeDetails(details);
    var report = {
      reportNumber: this.generateReportNumber(),
      type: 'lost',
      category: clean.category,
      description: clean.description,
      colour: clean.colour,
      brand: clean.brand,
      location: clean.location,
      approxDateTime: clean.approxDateTime,
      status: 'Active',
      submittedBy: this.getUserId(user)
    };

    ReportDataAccess.save(report);

    // The report is already saved, so a matching problem must not lose it.
    var matches = [];
    var matchingError = null;
    try {
      var result = MatchController.runMatching(report);
      matches = Array.isArray(result) ? result : [];
    } catch (err) {
      matchingError = err;
      if (typeof console !== 'undefined') { console.error('runMatching failed:', err); }
    }

    var response = { success: true, report: report, matches: matches };
    if (matchingError) { response.matchingError = matchingError.message; }
    return response;
  }
};
