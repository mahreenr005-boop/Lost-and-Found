// Owner: Person C
// MatchController: follows the sequence diagram.
// Rule: same category AND at least 2 of brand / colour / location / date (within 24h).
// A blank detail = unknown = does NOT count as a match.

const MatchController = {
  // TODO: runMatching(report, candidates): for each candidate:
  //   exists() check -> compare details -> new PotentialMatch -> isSufficientlySimilar
  //   -> if similar and not already recorded: save + NotificationController.notifyPotentialMatch
  //   returns the list of new matches
  runMatching(report, candidates) {},

  compareBrand(lost, found) {},     // same, ignore capitals
  compareColour(lost, found) {},
  compareLocation(lost, found) {},
  compareDateTime(lost, found) {}   // within MatchingRule.dateToleranceHours
};
