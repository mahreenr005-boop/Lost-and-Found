# Smart Lost & Found Platform – Prototype (ITEC 4010 Deliverable 3)

Group: Mahreen Rahman, Hana Khan, Steven Lu, Ali Fareed

**Live prototype:** https://mahreenr005-boop.github.io/Lost-and-Found/
**Source code:** https://github.com/mahreenr005-boop/Lost-and-Found

## About
A front-end prototype of the Smart Lost & Found Platform. It demonstrates one complete core scenario,
**Report a lost item and get matched** (FR3, FR6, FR7, FR10):

1. The user fills in the lost-item form.
2. The system saves the report (status Active).
3. The system compares it with the Active found-item reports already in the system.
4. Same category + at least 2 of brand / colour / location / date-time match -> a Potential Match (status Pending) is created.
5. The user gets a "Possible match found" notification.

A potential match is only a suggestion. It does not prove ownership (Business Rule 7).

Class and method names follow Design Class Diagram 1 and the Submit Lost Item Report sequence diagram
(for example `ReportController.submitLostReport`, `MatchController.runMatching`,
`NotificationController.notifyPotentialMatch`).

## How to Run
1. Open the live link above, or download/clone the repository and double-click `index.html`
   (Chrome, Safari or Edge). No install, server, framework or library is needed. It is plain HTML, CSS and JavaScript.
2. On an iPhone, use the live link.
3. Data is saved in the browser's localStorage, so each device and browser has its own data.
4. To reset the demo data, click **Reset Demo Data** at the bottom of any page.

### Pages
| Page | Purpose |
|---|---|
| `index.html` | Report a lost item (the form) |
| `my-reports.html` | The user's own reports and their status (FR9) |
| `notifications.html` | "Possible match found" notifications (FR7) |
| `found-items.html` | Search and browse Active found items, public details only (FR8, FR10) |
| `tests.html` | Runs the test scenarios and shows PASS/FAIL (running it resets the demo data) |

## How the Scenario Flows
1. The user fills in the form (`index.html`, `reportForm.js`).
2. `ReportController.submitLostReport(user, details)` validates the data. If a required field is empty,
   it returns the errors and nothing is saved.
3. Otherwise it saves the report (status Active) with `ReportDataAccess.save`.
4. `ReportDataAccess.findCandidates` returns the Active found reports in the same category, and
   `MatchController.runMatching(report, candidates)` compares them with the lost report.
5. For each new match, a Potential Match (status Pending) is saved and
   `NotificationController.notifyPotentialMatch` saves a notification: "Possible match found for your lost <item>".
   `sendToContact` simulates the email.
6. The form shows a confirmation with the report number, and the notification appears on `notifications.html`.

## Matching Rule
Compare the new lost report only with **Active** found reports (not Pending Handover). A match is the same
category AND at least 2 of these 4 details:

| Detail | Counts as a match when |
|---|---|
| Brand | same, ignoring capitals |
| Colour | same, ignoring capitals |
| Location | same, ignoring capitals |
| Date/time | within 24 hours |

A blank detail is unknown and does not count as a match. A pair that already has a Potential Match does not get a second one.

## Folder Structure
```
Lost-and-Found/
  index.html            Report a lost item
  my-reports.html       Own reports and statuses
  notifications.html    Possible-match notifications
  found-items.html      Browse/search active found items, public details only
  tests.html            Test scenarios with PASS/FAIL
  css/styles.css        Styling (responsive for phone and desktop)
  js/
    storage.js, seed.js, entities.js, dataAccess.js   Data layer: localStorage, mock data, entity and data-access classes
    matchingRule.js, matchController.js               Matching logic
    reportController.js, notificationController.js    Controllers
    reportForm.js, notificationsPage.js, myReportsPage.js, foundItemsPage.js   Page scripts
    tests.js                                          Test scenarios
  db/schema.sql         Database design (documentation only, not used by the prototype)
  README.md
```
Scripts are loaded with plain `<script src="...">` tags (no modules), so the pages also work when opened directly from disk.

## Implemented vs Simulated
| Part | Implemented / Simulated |
|---|---|
| Lost-item form with required-field validation (FR3) | Implemented |
| Saving reports | Simulated: browser localStorage instead of a database (`db/schema.sql` shows the real design) |
| Automatic matching (FR6) | Implemented: category + at least 2 of 4 details, blank = unknown, 24 h date tolerance, no duplicate pairs |
| PotentialMatch records | Implemented (status Pending, matched and unknown attributes) |
| Notification record and Notifications page (FR7) | Implemented |
| Email/SMS delivery (`sendToContact`) | Simulated: only shows "Simulated email sent to <email>" |
| Found-item browsing and search without private details (FR8, FR10) | Implemented (serial numbers and identifying markings are never shown) |
| View own reports and status (FR9) | Implemented (read-only) |
| Users, locations, categories, found reports | Simulated: seed data in `seed.js`. The signed-in user is fixed (Alex Chen) |
| Found-item reporting, staff receipt, claims, returns, accounts/login, admin settings, expiry/archiving (FR1, 2, 4, 5, 11–17) | Not implemented (outside this scenario) |

## Test Scenarios
Open `tests.html`. The page runs every scenario and shows PASS/FAIL. Results from the latest run:

| # | Requirement | Steps | Expected | Observed | Result |
|---|---|---|---|---|---|
| 1 | FR6, FR7 | Lost black Nike wallet (Library) vs found F-0001 | 1 Pending match (brand, colour, location) and 1 "Possible match found" notification | 1 match saved, matched: brand, colour, location; 1 notification | PASS |
| 2 | FR6 | Lost black wallet (Gym) vs found F-0002 (colour only) | No match | 0 matches | PASS |
| 3 | FR6 | Run matching twice for the same report | No duplicate match or notification | Matches 1 -> 1, notifications 1 -> 1 | PASS |
| 4 | FR4, FR5 | Matching item F-0004 is Pending Handover | Not matched | F-0004 not matched | PASS |
| 5 | FR3 | Submit with an empty category, then a valid form | Error and nothing saved, then 1 report saved | 0 saved, error returned; then 1 saved | PASS |
| 6 | FR10 | Load `found-items.html` | No serial numbers or markings visible | No private details shown | PASS (hosted; on `file://` the browser blocks the automatic check, so look at the page by eye) |

## Demo Script
1. Open the live link. This is the lost-item form for one scenario: report a lost item and get matched.
2. Press the submit button with the required fields empty. Show the error messages and point out that nothing was saved (scenario 5).
3. Fill in: Category **Wallet**, Description "Black wallet", Colour **Black**, Brand **Nike**, Location **Library**,
   and a date/time close to 2026-12-01 15:30. Submit and show the confirmation with the report number and the match.
4. Open **Notifications**. Show the new "Possible match found for your lost wallet" notification (unread),
   and point out that a possible match is not proof of ownership.
5. Open **Found Items**. Show that only public details are listed. Try the search and the category filter.
6. Open **My Reports**. Show the new report and its status.
7. Go back and submit the same report again. Show that no second match or notification appears (scenario 3).
8. Open **tests.html** and show all 6 scenarios passing.

## Limitations and Future Improvements
- No real database or server: data lives in one browser and is not shared between devices.
- No login: the user is fixed. Real accounts, email verification and roles are not built (FR1, FR2).
- Matching runs when a lost report is submitted. Matching a newly activated found report against existing lost reports (FR6, BR5) is not built.
- No found-item reporting, staff receipt, claims, returns, unclaimed-item handling or archiving.
- Matching is exact (same brand, colour and location text) apart from date/time (24 hours), so small spelling differences count as no match.
- Notifications are not really emailed or texted.
- Tested on desktop Chrome and at iPhone screen width. Not tested on every browser or device.
- Future work: backend and SQL database, authentication, staff console, claims and returns, photo upload.
