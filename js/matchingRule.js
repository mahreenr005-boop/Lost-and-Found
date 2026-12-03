// Owner: Person C
// MatchingRule from Design Class Diagram 1 (see DDR-1).

const MatchingRule = {
  minSupportingMatches: 2,   // keep the threshold here, don't hard-code 2 elsewhere
  dateToleranceHours: 24,

  // Used to decide if a potential match has enough supporting details.
  // The category must already be the same, so we only count the extra details.
  isSufficientlySimilar(match) {
    return match.supportingMatchCount() >= this.minSupportingMatches;
  }
};
