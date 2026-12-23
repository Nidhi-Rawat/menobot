// Every link was opened and checked on 2026-12-24 (title, channel, playable).
const video = (title, channel, minutes, id) => ({ title, channel, minutes, url: `https://www.youtube.com/watch?v=${id}` });

module.exports = {
  mild: {
    type: "Stretching",
    advice: "Light movement and a warm drink can be enough today. Stop if anything hurts.",
    videos: [
      video("15 Min. Period & PMS Stretch", "Mady Morrison", 15, "2X78NWuRfJU"),
      video("15 min Gentle Yoga for Period: hips and lower back", "Yoga with Uliana", 16, "-E1ureTbhe8"),
    ],
  },
  moderate: {
    type: "Gentle poses",
    advice: "Try slow poses with support, a warm water bottle on your tummy, and rest between activities.",
    videos: [
      video("Yoga for Cramps and PMS", "Yoga With Adriene", 21, "4JaCcp39iVI"),
      video("20 Min Yoga For Period Pain", "Charlie Follows", 22, "_ta-8gMYG2s"),
    ],
  },
  severe: {
    type: "Relaxation and breathing",
    advice:
      "Rest, use warmth and breathe slowly. If the pain is worse than usual, or painkillers have not helped, contact a doctor soon.",
    videos: [
      video("How to Practice Belly Breathing", "Nemours Children's Health", 2, "_xQJ2O4b5TM"),
      video("Diaphragmatic Breathing: 2 Minute Exercise for Pain Control", "Neuroscience Group", 3, "shjW6Qav3xc"),
    ],
  },
};
