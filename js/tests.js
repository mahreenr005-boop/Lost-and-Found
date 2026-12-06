// Owner: Person C
// Runs the test scenarios and shows PASS/FAIL in tests.html.
// Each scenario resets the demo data first so results are repeatable.
// NOTE: running these tests resets the demo data (the page resets it again at the end).
//
// 1) Category + 2 details match an Active found item -> match + notification (FR6, FR7)
// 2) Category + only 1 detail -> NO match (FR6)
// 3) Same report submitted twice -> NO duplicate match (FR6)
// 4) Matching found item is Pending Handover -> NOT matched (FR4, FR5)
// 5) Required field empty -> error, nothing saved (FR3)
// 6) Found items page does not show serial numbers (FR10)

const TEST_USER = { userId: "U001" };
// NOTE: running these tests resets the demo data.

// Used to make a saved lost report for a test
function makeLost(details) {
  const base = {
    category: "Wallet", description: "Lost wallet",
    colour: "", brand: "", location: "", approxDateTime: "",
    submittedBy: "U001"
  };
  for (const key in details) {
    base[key] = details[key];
  }
  const report = new LostItemReport(base);
  ReportDataAccess.save(report);
  return report;
}

function countReports() { return Storage.load(Storage.KEYS.reports).length; }
function countMatches() { return Storage.load(Storage.KEYS.matches).length; }
function countNotifications() { return Storage.load(Storage.KEYS.notifications).length; }

// Each test returns { expected, observed, pass }
const TESTS = [
  {
    name: "1. Category + 2 details match an Active found item",
    requirement: "FR6, FR7",
    steps: "Lost black Nike wallet (Library) vs found F-0001, then run matching.",
    run() {
      Storage.resetDemoData();
      const lost = makeLost({ colour: "Black", brand: "nike", location: "Library" });
      const matches = MatchController.runMatching(lost, ReportDataAccess.findActiveFound(null, lost.category));
      const forF1 = matches.filter(m => m.foundReportNumber === "F-0001");
      const notes = Storage.load(Storage.KEYS.notifications);
      const matchOk = forF1.length === 1 && countMatches() === 1 &&
        forF1[0].matchedAttributes.length === 3 && forF1[0].status === "Pending";
      const noteOk = notes.length === 1 && notes[0].userId === "U001" &&
        String(notes[0].message).indexOf("Possible match found") === 0;
      return {
        expected: "1 Pending match with F-0001 (brand, colour, location) and 1 notification 'Possible match found...' for the lost reporter",
        observed: countMatches() + " match(es) saved, matched: [" + (matches[0] ? matches[0].matchedAttributes.join(", ") : "none") +
          "]; " + notes.length + " notification(s)" + (noteOk ? "" : " (notification missing/wrong: needs Person D's notifyPotentialMatch)"),
        pass: matchOk && noteOk
      };
    }
  },
  {
    name: "2. Category + only 1 detail matches",
    requirement: "FR6",
    steps: "Lost black wallet (no brand, Gym) vs found items: F-0002 matches colour only.",
    run() {
      Storage.resetDemoData();
      const lost = makeLost({ colour: "Black", location: "Gym", approxDateTime: "2026-10-01T10:00" });
      // Only F-0002 (black, Cafeteria, 20 Nov) is compared, so just 1 detail (colour) matches
      const f2 = [ReportDataAccess.findByNumber("F-0002")];
      const matches = MatchController.runMatching(lost, f2);
      return {
        expected: "No match created, no match saved",
        observed: matches.length + " match(es) returned, " + countMatches() + " saved",
        pass: matches.length === 0 && countMatches() === 0
      };
    }
  },
  {
    name: "3. Same report matched twice",
    requirement: "FR6",
    steps: "Run matching twice for the same lost report.",
    run() {
      Storage.resetDemoData();
      const lost = makeLost({ colour: "Black", brand: "Nike", location: "Library" });
      const candidates = ReportDataAccess.findActiveFound(null, lost.category);
      MatchController.runMatching(lost, candidates);
      const afterFirst = countMatches();
      const notesFirst = countNotifications();
      const second = MatchController.runMatching(lost, candidates);
      return {
        expected: "Second run creates no new match; matches and notifications stay the same",
        observed: "Matches " + afterFirst + " -> " + countMatches() + ", notifications " + notesFirst + " -> " +
          countNotifications() + ", second run returned " + second.length,
        pass: afterFirst > 0 && second.length === 0 && countMatches() === afterFirst &&
          countNotifications() === notesFirst
      };
    }
  },
  {
    name: "4. Matching found item is Pending Handover",
    requirement: "FR4, FR5",
    steps: "Lost black Nike wallet (Library) vs every found wallet including F-0004 (Pending Handover).",
    run() {
      Storage.resetDemoData();
      const lost = makeLost({ colour: "Black", brand: "Nike", location: "Library" });
      const all = Storage.load(Storage.KEYS.reports).filter(r => r.type === "found");
      const matches = MatchController.runMatching(lost, all);
      const touchedPending = matches.some(m => m.foundReportNumber === "F-0004");
      const activeOnly = ReportDataAccess.findActiveFound(null, "Wallet")
        .every(r => r.status === "Active");
      return {
        expected: "F-0004 is never matched, and findActiveFound returns Active items only",
        observed: "F-0004 matched: " + touchedPending + "; matches created: " + matches.length + "; active-only list: " + activeOnly,
        pass: !touchedPending && activeOnly && matches.length === 1
      };
    }
  },
  {
    name: "5. Required field left empty",
    requirement: "FR3",
    steps: "Submit the lost item form data with an empty category, then a valid one.",
    run() {
      Storage.resetDemoData();
      const before = countReports();
      let errorShown = false;
      try {
        const result = ReportController.submitLostReport(TEST_USER, {
          category: "", description: "", colour: "Black", brand: "", location: "", approxDateTime: ""
        });
        if (result === undefined || result === null || result.error || result.errors) { errorShown = true; }
      } catch (e) {
        errorShown = true;
      }
      const savedInvalid = countReports() - before;

      let validSaved = 0;
      try {
        ReportController.submitLostReport(TEST_USER, {
          category: "Wallet", description: "Lost wallet", colour: "Black", brand: "Nike",
          location: "Library", approxDateTime: "2026-12-01T15:00"
        });
        validSaved = countReports() - before;
      } catch (e) {
        validSaved = 0;
      }
      return {
        expected: "Invalid form: error and nothing saved. Valid form: exactly 1 report saved (needs Person D's submitLostReport)",
        observed: "Invalid form saved " + savedInvalid + " report(s), error reported: " + errorShown +
          "; valid form saved " + validSaved + " report(s)",
        pass: savedInvalid === 0 && errorShown && validSaved === 1
      };
    }
  },
  {
    name: "6. Found items page hides serial numbers",
    requirement: "FR10",
    steps: "Load found-items.html and look for serial numbers / unique markings.",
    async: true,
    run(done) {
      const secrets = ["NK-48213", "GC-99120", "IMEI-", "Initials A.C.", "Torn corner", "Gold zipper"];
      Storage.resetDemoData();
      const frame = document.createElement("iframe");
      frame.style.display = "none";
      frame.src = "found-items.html";
      frame.onload = function () {
        let text = "";
        try {
          text = frame.contentDocument.body.innerText;
        } catch (e) {
          done({ expected: "No serial numbers or unique markings on the page", observed: "Browser blocked the check on file://. Check found-items.html by eye.", pass: null });
          return;
        }
        const leaked = secrets.filter(s => text.indexOf(s) !== -1);
        const hasItems = text.indexOf("F-0001") !== -1 || text.toLowerCase().indexOf("wallet") !== -1;
        done({
          expected: "Found items are listed with public details only (no serial numbers or unique markings)",
          observed: leaked.length === 0 ? (hasItems ? "No private details shown" : "Page lists no items yet (needs Person B)") :
            "Leaked: " + leaked.join(", "),
          pass: leaked.length === 0 && hasItems
        });
      };
      document.body.appendChild(frame);
    }
  }
];

// Used to show one result row
function showResult(table, test, result) {
  const row = table.insertRow();
  const status = result.pass === true ? "PASS" : (result.pass === null ? "CHECK" : "FAIL");
  const cells = [test.name, test.requirement, test.steps, result.expected, result.observed, status];
  for (let i = 0; i < cells.length; i++) {
    const cell = row.insertCell();
    cell.textContent = cells[i];
    if (i === 5) {
      cell.className = status === "PASS" ? "pass" : (status === "FAIL" ? "fail" : "check");
      cell.style.fontWeight = "bold";
      cell.style.color = status === "PASS" ? "#2E8B57" : (status === "FAIL" ? "#C0504D" : "#8A969C");
    }
  }
}

function runAllTests() {
  const table = document.getElementById("testResults");
  const head = table.createTHead().insertRow();
  ["Scenario", "Requirement", "Steps", "Expected", "Observed", "Result"].forEach(function (t) {
    const th = document.createElement("th");
    th.textContent = t;
    head.appendChild(th);
  });

  let index = 0;
  function next() {
    if (index >= TESTS.length) {
      Storage.resetDemoData(); // leave the demo clean
      return;
    }
    const test = TESTS[index++];
    if (test.async) {
      test.run(function (result) { showResult(table, test, result); next(); });
      return;
    }
    let result;
    try {
      result = test.run();
    } catch (e) {
      result = { expected: "Test runs without errors", observed: "Error: " + e.message, pass: false };
    }
    showResult(table, test, result);
    next();
  }
  next();
}

runAllTests();
