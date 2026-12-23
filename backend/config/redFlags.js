// Red flags and what to do, based on NHS pages (links in docs/DECISIONS.md). To confirm with guide.
// The check is deliberately broad: a false alarm is safer than a missed warning.
const PAIN = "(pain|cramp|hurt|ache|dard)";

module.exports = [
  {
    key: "self_harm",
    patterns: [/\b(suicid\w*|kill (myself|me)|end my life|want to die|self[- ]?harm\w*|hurt(ing)? myself|marna chaht\w+|khudkhushi|khudkushi|jeena nahi)\b/i],
    reply:
      "I am really sorry you are feeling this way. You deserve help from a person right now. In India, call Tele-MANAS on 14416 (free, 24x7). If you are in danger, call 112 or go to the nearest hospital, and please tell someone near you.",
  },
  {
    key: "emergency",
    patterns: [
      /\b(faint\w*|pass(ed|ing) out|black(ed|ing) out|collaps\w*|unconscious|behosh\w*)\b/i,
      /\b(can'?t|cannot|can not|trouble|difficulty|hard to|short(ness)? of) (breath\w*)/i,
      /\b(chest pain|saans nahi|seene mein dard)\b/i,
    ],
    reply:
      "Please see a doctor now. Fainting, trouble breathing or chest pain needs emergency care. Call 112 (India) or go to the nearest hospital, and do not travel alone.",
  },
  {
    key: "pregnancy",
    // Possible pregnancy together with pain or bleeding.
    all: [
      /\b(pregnan\w*|garbhvati|conceiv\w*|positive (pregnancy )?test)\b/i,
      new RegExp(`${PAIN}|bleed|spotting|khoon|dizz|chakkar`, "i"),
    ],
    reply:
      "Please see a doctor now. Pain or bleeding when you could be pregnant needs to be checked the same day. If the pain is sharp and sudden, or you feel dizzy or faint, call 112 (India) or go to the nearest hospital.",
  },
  {
    key: "heavy_bleeding",
    patterns: [
      /\b(soak\w*|fill\w*|chang\w*)\b.{0,40}\b(pads?|tampons?|cups?)\b.{0,40}\b(hour\w*|hr|hrs|ghant\w*)\b/i,
      /\b(pads?|tampons?)\b.{0,40}\b(every|each|per|in an?|har|ek)\b.{0,15}\b(hour\w*|hr|ghant\w*)\b/i,
      /\b(very|really|extremely|too|so) (heavy|much) (bleed\w*|blood|flow|period\w*)/i,
      /\bbleeding\b.{0,20}\b(very|really|extremely|so|too) (heav\w*|much)\b/i,
      /\bbleeding\b.{0,20}\b(won'?t|not|doesn'?t|isn'?t) stop\w*/i,
      /\b(large|big|huge) (blood )?clots?\b/i,
      /\b(bahut|bohot|zyada|jyada)\b.{0,20}\b(bleeding|khoon)\b|\b(bleeding|khoon)\b.{0,20}\b(bahut|bohot|zyada|jyada)\b/i,
    ],
    reply:
      "Please see a doctor today. Changing a pad every 1 to 2 hours, or passing large clots, counts as very heavy bleeding. If you also feel dizzy, weak or faint, call 112 (India) or go to the nearest hospital now.",
  },
  {
    key: "infection",
    // Tampon or cup together with fever, rash or feeling very unwell.
    all: [/\b(tampons?|menstrual cup|cup)\b/i, /\b(fever|high temperature|bukhar|rash|vomit\w*|dizz\w*|confus\w*)\b/i],
    reply:
      "Please see a doctor now. Fever, rash or feeling very unwell while using a tampon or cup can be a rare but serious infection. Take the tampon or cup out and tell the doctor you were using one.",
  },
  {
    key: "severe_pain",
    patterns: [
      new RegExp(`\\b(severe|unbearable|worst|extreme|excruciating|intense|sudden|sharp|stabbing)\\b.{0,30}${PAIN}`, "i"),
      new RegExp(`${PAIN}\\w*\\b.{0,30}\\b(severe|unbearable|excruciating|worst|extreme|intense)\\b`, "i"),
      /\bpain ?killers?\b.{0,30}\b(not|no|don'?t|doesn'?t|didn'?t|isn'?t|aren'?t|stopped)\b/i,
      /\b(bahut|bohot|zyada|jyada|tez|bardasht nahi)\b.{0,25}\bdard\b|\bdard\b.{0,25}\b(bahut|bohot|zyada|jyada|tez|bardasht nahi)\b/i,
    ],
    reply:
      "Please see a doctor soon, today if you can. Period pain that is severe, sudden, worse than usual, or not helped by painkillers should be checked. If you also faint, have a fever or could be pregnant, call 112 (India) or go to the nearest hospital now.",
  },
];
