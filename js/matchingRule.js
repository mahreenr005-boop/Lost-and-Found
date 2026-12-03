// Owner: Person C
// MatchingRule from Design Class Diagram 1 (see DDR-1).

const MatchingRule = {
  minSupportingMatches: 2,   // keep the threshold here, don't hard-code 2 elsewhere
  dateToleranceHours: 24,

  // TODO: isSufficientlySimilar(match): match.supportingMatchCount() >= minSupportingMatches
  isSufficientlySimilar(match) {}
};
