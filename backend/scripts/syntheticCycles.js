// SYNTHETIC cycle lengths. No real person's data is used here.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

// Gaps spread around an average, close to a bell curve.
function createGaps(random, { average, spread, count }) {
  return Array.from({ length: count }, () => {
    const bell = (random() + random() + random() + random() - 2) * Math.sqrt(3);
    return Math.max(15, Math.round(average + bell * spread));
  });
}

module.exports = { createRandom, createGaps };
