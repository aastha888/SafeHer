// Point deductions based on time of day.
// The idea: it's statistically riskier to be out late at night, so we
// subtract more points during night hours, fewer during dusk/dawn, and
// none during the day.
const NIGHT_DEDUCTION = 30;       // 10 PM - 5 AM
const DUSK_DAWN_DEDUCTION = 15;   // 5-7 AM and 8-10 PM

// Score cutoffs that decide the risk label shown to the user.
const SAFE_THRESHOLD = 70;
const CAUTION_THRESHOLD = 40;

// Looks at the hour and decides how risky that time of day is.
// Returns how many points to subtract, and why (for logging/debugging).
function getTimeOfDayFactor(date) {
  const hour = date.getHours(); // 0-23

  if (hour >= 22 || hour < 5) {
    // 10 PM to 4:59 AM = night
    return { impact: -NIGHT_DEDUCTION, description: 'Nighttime hours (10 PM - 5 AM) carry higher risk' };
  }

  if ((hour >= 5 && hour < 7) || (hour >= 20 && hour < 22)) {
    // 5-6:59 AM or 8-9:59 PM = dusk/dawn
    return { impact: -DUSK_DAWN_DEDUCTION, description: 'Dusk/dawn hours carry moderate risk' };
  }

  // 7 AM to 7:59 PM = daytime, no penalty
  return { impact: 0, description: 'Daytime hours (7 AM - 8 PM) carry no additional risk' };
}

// Converts the final number into a simple word the app can color-code.
function getRiskLevel(score) {
  if (score >= SAFE_THRESHOLD) return 'safe';
  if (score >= CAUTION_THRESHOLD) return 'caution';
  return 'unsafe';
}

// Main function. Takes a location and a time, returns a safety score.
// latitude/longitude aren't used yet - they're here so that later, when we
// add "how many incidents were reported nearby" as a second factor, we don't
// have to change how this function is called from elsewhere.
function calculateScore(latitude, longitude, timestamp = Date.now()) {
  const date = new Date(timestamp);

  const factors = []; // keeps a record of every reason the score changed

  const timeFactor = getTimeOfDayFactor(date);
  factors.push({
    type: 'time_of_day',
    impact: timeFactor.impact,
    description: timeFactor.description,
  });

  // (Later: more factors get pushed here, e.g. nearby incident reports)

  // Everyone starts at a perfect 100, then we subtract each factor's impact.
  let score = 100;
  for (const factor of factors) {
    score += factor.impact;
  }

  // Keep the score between 0 and 100 no matter what.
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    riskLevel: getRiskLevel(score),
    factors,
  };
}

module.exports = { calculateScore };