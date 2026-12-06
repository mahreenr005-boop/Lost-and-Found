# Smart Lost & Found – Prototype (ITEC 4010 Deliverable 3)

Group: Mahreen Rahman, Hana Khan, Steven Lu, Ali Fareed

## About
A front-end prototype of the Smart Lost & Found Platform. It demonstrates one complete core scenario,
**Report a lost item and get matched** (FR3, FR6, FR7, FR10):

1. The user fills in the lost-item form.
2. The system saves the report (status Active).
3. The system compares it with the Active found-item reports already in the system.
4. Same category + at least 2 of brand / colour / location / date-time match -> a Potential Match (status Pending) is created.
5. The user gets a "Possible match found" notification.

A potential match is only a suggestion. It does not prove ownership (Business Rule 7).

## How to Run
1. Download or clone this repository.
2. Open `index.html` in Google Chrome, Safari or Edge (double-click it). No installs, no server.
3. Demo: Report Lost Item -> Category **Wallet**, Description "Black wallet", Colour **Black**, Brand **Nike**,
   Location **Library**, Date/time **2026-12-01 15:30** -> submit -> open **Notifications**.
4. To run the tests, open `tests.html` (this resets the demo data).

Live version (GitHub Pages): https://mahreenr005-boop.github.io/Lost-and-Found/
On a phone, open this link instead of the file.
Data is stored in the browser's localStorage, so each device/browser has its own data.

## Folder Structure
```
lost-and-found/
  index.html            Report a lost item (ReportForm)
  my-reports.html       Own reports and statuses (MyReportsPage, FR9)
  notifications.html    Possible-match notifications (NotificationsPage)
  found-items.html      Browse/search active found items, public details only (FR8, FR10)
  tests.html            Test scenarios with PASS/FAIL
  css/styles.css        Styling (responsive for phone and desktop)
  js/
    storage.js, seed.js, entities.js, dataAccess.js   Data layer: localStorage, mock data, entity and data-access classes
    matchingRule.js, matchController.js               Matching logic
    reportController.js, notificationController.js    Controllers
    reportForm.js, notificationsPage.js, myReportsPage.js, foundItemsPage.js   Page scripts
    tests.js                                          Test scenarios
  db/schema.sql         Database design (documentation only, not used by the prototype)
```
Class and method names follow Design Class Diagram 1 and the Submit Lost Item Report sequence diagram.

## Implemented vs Simulated
| Part | Implemented / Simulated |
|---|---|
| Lost-item form with required-field validation (FR3) | Implemented |
| Saving reports | Simulated: browser localStorage instead of a database (`db/schema.sql` shows the real design) |
| Automatic matching (FR6, DDR-1) | Implemented: category + at least 2 of 4 details, blank = unknown, 24 h date tolerance, no duplicate pairs |
| PotentialMatch records | Implemented (status Pending, matched and unknown attributes) |
| Notification record and Notifications page (FR7) | Implemented |
| Email/SMS delivery (`sendToContact`) | Simulated: only shows "Simulated email sent to <email>" |
| Found-item browsing and search without private details (FR8, FR10) | Implemented (staff-only serial numbers/markings are never shown) |
| View own reports and status (FR9) | Implemented (read-only) |
| Found reports, staff receipt, claims, returns, accounts/login, admin settings, expiry/archiving (FR1, 2, 4, 5, 11-17) | Not implemented. Found items are mock data; the logged-in user is fixed (Alex Chen) |

## Test Scenarios
Run `tests.html`. Observed results from the latest run:

| # | Requirement | Steps | Expected | Observed | Result |
|---|---|---|---|---|---|
| 1 | FR6, FR7 | Lost black Nike wallet (Library) vs found F-0001 | 1 Pending match (brand, colour, location) and 1 "Possible match found" notification | 1 match saved, matched: brand, colour, location; 1 notification | PASS |
| 2 | FR6 | Lost black wallet (Gym) vs F-0002 (colour only) | No match | 0 matches | PASS |
| 3 | FR6 | Run matching twice for the same report | No duplicate match or notification | Matches 1 -> 1, notifications 1 -> 1 | PASS |
| 4 | FR4, FR5 | Matching item F-0004 is Pending Handover | Not matched | F-0004 not matched | PASS |
| 5 | FR3 | Submit with empty category, then a valid form | Error and nothing saved, then 1 report saved | 0 saved, error returned; then 1 saved | PASS |
| 6 | FR10 | Open found-items.html | No serial numbers/markings visible | Must be checked by eye on file:// (browser blocks the automatic check); automatic when hosted | CHECK |

## Limitations and Future Improvements
- No real database or server: data lives in one browser and is not shared between devices.
- No login: the user is fixed. Real accounts, email verification and roles are not built (FR1, FR2).
- Matching runs when a lost report is submitted. Matching a newly activated found report against existing lost reports (FR6, BR5) is not built.
- No found-item reporting, staff receipt, claims, returns, unclaimed-item handling or archiving.
- Matching is exact (same brand/colour/location text); a real rule would allow similar locations and spellings (locationTolerance in MatchingRule).
- Notifications are not really emailed or texted.
- Future work: backend + SQL database, authentication, staff console, claims and returns, photo upload.

## Team
| Member | Part |
|---|---|
| Mahreen Rahman (Person A) | Data layer (storage, seed data, entities, data access, schema) |
| Ali Fareed (Person B) | Screens and styling |
| Hana Khan (Person C) | Matching logic and tests |
| Steven Lu (Person D) | Controllers, README, integration |
