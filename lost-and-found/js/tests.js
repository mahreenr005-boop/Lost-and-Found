// Owner: Person C
// Runs the test scenarios and shows PASS/FAIL in tests.html.
// Call Storage.resetDemoData() before each test so results are repeatable.
// 1) Category + 2 details match an Active found item -> match + notification (FR6, FR7)
// 2) Category + only 1 detail -> NO match (FR6)
// 3) Same report submitted twice -> NO duplicate match (FR6)
// 4) Matching found item is Pending Handover -> NOT matched (FR4, FR5)
// 5) Required field empty -> error, nothing saved (FR3)
// 6) Found items page does not show serial numbers (FR10)
