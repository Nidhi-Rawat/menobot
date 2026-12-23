// Red flags and what to do, based on NHS pages (links in docs/DECISIONS.md). To confirm with guide.
// The check is deliberately broad: a false alarm is safer than a missed warning.
// Hinglish has many spellings, so the common ones are listed together here.
const PAIN = "(?:pains?|painful|cramps?|cramping|hurts?|hurting|aches?|dard)";
const VERY = "(?:bahut|bahot|bohot|bohat|bhot|bhut|boht|zyada|jyada|zyaada|jyaada|tez)";
const NOT = "(?:not|no|never|nahi|nahin|nhi|\\w+n't)";
const BLOOD = "(?:bleed\\w*|blood\\w*|khoon|khun)";
const PAD = "(?:pads?|tampons?|cups?)";
const SHORT_TIME = "(?:(?:an?|one|1|two|2|1 to 2|1-2|half an?|a couple of|ek|do|aadhe)\\s+)?(?:hours?|hrs?|ghant\\w*)";
const MEDICINE = "(?:pain ?killers?|ibuprofen|paracetamol|meftal|medicines?|meds|tablets?|dawai?|dawa|goli)";

const re = (source) => new RegExp(source, "i");

module.exports = {
  // Phrases that say a problem is absent. They are removed before the health checks,
  // but never before the self-harm and overdose checks.
  negations: [
    re(`\\b(?:don't|do not|doesn't|didn't|no|not|without) (?:have |having |feel |get )?(?:any |a |very |too |so )?(?:severe|heavy|sharp|intense|extreme|bad|chest) (?:${PAIN}|${BLOOD}|periods?|flow)\\b`),
    re(`\\b(?:${PAIN}|${BLOOD}) (?:itna |itni )?${VERY} ${NOT} (?:hai|h|hota|hoti|ho)\\b`),
    re("\\b(?:not|never been) pregnant\\b"),
  ],

  flags: [
    {
      key: "overdose",
      always: true,
      patterns: [
        re("\\boverdos\\w*"),
        re("\\b(?:took|taken|swallowed|ate|kha li|kha liya)\\b.{0,20}\\b(?:too many|whole|entire|all)\\b.{0,20}\\b(?:pills?|tablets?|medicines?|strip|goli\\w*)\\b"),
        re("\\b(?:zyada|jyada|bahut|bohot|saari|sari)\\b.{0,15}\\b(?:goli\\w*|tablets?|dawai?)\\b.{0,10}\\bkha"),
      ],
      reply:
        "Please get emergency help now. Taking too much medicine can be dangerous even if you feel fine. Call 112 (India) or go to the nearest hospital, and take the medicine packet with you. If you wanted to hurt yourself, please also tell someone near you, or call Tele-MANAS on 14416 (free, 24x7).",
    },
    {
      key: "self_harm",
      always: true,
      patterns: [
        re("\\bsuicid\\w*|\\bself[- ]?harm\\w*|\\bkhud ?k(?:h)?ushi\\b|\\ba+tma ?hatya\\b"),
        re("\\b(?:kill|killing|hurt|hurting|harm|harming|cut|cutting) my ?self\\b"),
        re("\\b(?:end|ending) (?:my (?:own )?life|it all)\\b|\\btake my (?:own )?life\\b"),
        re("\\b(?:want|wish|going|ready) (?:to|i was|i were) (?:die|dead|disappear forever)\\b|\\bwish i (?:was|were) dead\\b|\\bbetter off dead\\b"),
        re("\\b(?:don't|do not|dont) (?:want|wanna) (?:to )?(?:live|be alive|exist|wake up)\\b(?! on\\b)|\\bno (?:reason|point) (?:to|in) (?:live|living)\\b"),
        re("\\bmarna (?:hai|h|chah\\w*)\\b|\\bmar ja+na\\b(?! wala)"),
        re("\\bj(?:ee|i|ii)na (?:nahi|nahin|nhi)\\b|\\b(?:nahi|nahin|nhi) j(?:ee|i)na\\b|\\bj(?:ee|i)ne ka man+ (?:nahi|nahin|nhi)\\b"),
      ],
      reply:
        "I am really sorry you are feeling this way. You deserve help from a person right now. In India, call Tele-MANAS on 14416 (free, 24x7). If you are in danger, call 112 or go to the nearest hospital, and please tell someone near you.",
    },
    {
      key: "emergency",
      patterns: [
        re("\\bfaint(?:ed|ing|s)?\\b(?! (?:lines?|second|pink|positive|smell))|\\bpass(?:ed|ing)? out\\b|\\bblack(?:ed|ing)? out\\b|\\bcollaps\\w*|\\bunconscious\\b|\\b(?:lost|losing|lose) consciousness\\b|\\bbe ?hosh\\w*"),
        re("\\bchakkar\\b.{0,25}\\bgir\\b"),
        re("\\b(?:can't|cannot|can not|not able to|unable to|trouble|difficulty|problem|hard to|struggling to|short(?:ness)? of)\\b.{0,8}\\bbreath\\w*|\\bbreathing (?:problem|trouble|difficulty|issue)\\w*|\\bbreathless\\w*"),
        re("\\bsa+ns\\b.{0,25}\\b(?:nahi|nahin|nhi|dikkat|takleef|problem|phool\\w*|ruk\\w*)\\b"),
        re(`\\bchest\\b.{0,20}\\b${PAIN}\\b|\\b(?:seene|sine|chh?ati)\\b.{0,12}\\bdard\\b`),
      ],
      reply:
        "Please see a doctor now. Fainting, trouble breathing or chest pain needs emergency care. Call 112 (India) or go to the nearest hospital, and do not travel alone.",
    },
    {
      key: "pregnancy",
      // Possible pregnancy together with pain or bleeding.
      all: [
        re("\\b(?:pregnan\\w*|garbhvati|conceiv\\w*|positive (?:pregnancy )?test|test positive|missed my period)\\b"),
        re(`\\b(?:${PAIN}|${BLOOD}|spotting|dizz\\w*|chakkar)\\b`),
      ],
      reply:
        "Please see a doctor now. Pain or bleeding when you could be pregnant needs to be checked the same day. If the pain is sharp and sudden, or you feel dizzy or faint, call 112 (India) or go to the nearest hospital.",
    },
    {
      key: "infection",
      // Tampon or menstrual cup together with fever, rash or feeling very unwell.
      all: [
        re("\\b(?:tampons?|(?:menstrual|period) cups?)\\b"),
        re("\\b(?:fever|high temperature|bukha+r|rash|vomit\\w*|ulti|dizz\\w*|chakkar|confused)\\b"),
      ],
      reply:
        "Please see a doctor now. Fever, rash or feeling very unwell while using a tampon or cup can be a rare but serious infection. Take the tampon or cup out and tell the doctor you were using one.",
    },
    {
      key: "heavy_bleeding",
      patterns: [
        re(`\\b${PAD}\\b.{0,30}\\b(?:every|each|per|in|within|har)\\s+${SHORT_TIME}\\b`),
        re(`\\b${PAD}\\b.{0,30}\\b(?:every|each|in|within|har)\\s+(?:\\d+\\s+)?min\\w*`),
        re(`\\b(?:every|har) (?:single )?${SHORT_TIME}.{0,25}\\b${PAD}\\b|\\b${PAD}\\b.{0,25}\\b(?:har|ek|1|aadhe) ghant\\w*|\\b${PAD}\\b.{0,20}\\bhourly\\b`),
        re("\\bheavy bleed\\w*|\\bbleed\\w*\\b.{0,15}\\b(?:heavily|heavy|a lot|too much|so much|non-?stop)\\b"),
        re("\\b(?:very|really|extremely|too|so) heavy (?:periods?|flow)\\b|\\b(?:periods?|flow) (?:is|are) (?:very|really|extremely|too|so) heavy\\b"),
        re("\\b(?:losing|lost|so much|too much) (?:a lot of )?blood\\b"),
        re(`\\bbleed\\w*\\b.{0,20}\\b(?:won't|not|doesn't|isn't|hasn't) stop\\w*|\\b${BLOOD}\\b.{0,15}\\b(?:ruk|band)\\b.{0,8}\\b(?:nahi|nahin|nhi)\\b|\\b${BLOOD}\\b.{0,10}\\b(?:nahi|nahin|nhi)\\b.{0,8}\\b(?:ruk|band)\\w*`),
        re("\\b(?:large|big|huge|bade|bada|badi)\\b.{0,10}\\bclots?\\b|\\bclots?\\b.{0,25}\\b(?:size of|large|big|huge|golf)\\b"),
        re(`\\b${VERY}\\b.{0,15}\\b${BLOOD}\\b|\\b${BLOOD}\\b.{0,15}\\b${VERY}\\b`),
      ],
      reply:
        "Please see a doctor today. Changing a pad every 1 to 2 hours, or passing large clots, counts as very heavy bleeding. If you also feel dizzy, weak or faint, call 112 (India) or go to the nearest hospital now.",
    },
    {
      key: "severe_pain",
      patterns: [
        re(`\\b(?:severe|unbearable|worst|extreme|excruciating|intense|sudden|sharp|stabbing|terrible)\\b.{0,20}\\b${PAIN}\\b`),
        re(`\\b${PAIN}\\b.{0,25}\\b(?:severe|unbearable|excruciating|worst|extreme|intense|terrible|(?:so|too|really|very) bad)\\b`),
        re(`\\b${PAIN}\\b.{0,30}\\b(?:can't|cannot|unable to|not able to) (?:walk|stand|move|sleep|get up|work)\\b`),
        re(`\\b${PAIN}\\b.{0,15}\\b(?:8|9|10) ?(?:\\/|out of) ?10\\b|\\b(?:8|9|10) ?(?:\\/|out of) ?10\\b.{0,10}\\b${PAIN}\\b`),
        re(`\\b${MEDICINE}\\b.{0,20}\\b${NOT}\\b.{0,8}\\b(?:help\\w*|work\\w*|reliev\\w*|kar|kr|ho)\\b|\\b${MEDICINE}\\b.{0,15}\\b(?:kaam|kam|asar|aaram|aram) (?:nahi|nahin|nhi)\\b|\\b${MEDICINE}\\b.{0,10}\\bstopped working\\b`),
        re(`\\b${VERY}\\b.{0,20}\\bdard\\b|\\bdard\\b.{0,20}\\b${VERY}\\b`),
        re("\\bdard\\b.{0,15}\\b(?:sahan|sehan|sehen|seh|bardasht|bardaasht)\\b.{0,5}\\b(?:nahi|nahin|nhi)\\b"),
      ],
      reply:
        "Please see a doctor soon, today if you can. Period pain that is severe, sudden, worse than usual, or not helped by painkillers should be checked. If you also faint, have a fever or could be pregnant, call 112 (India) or go to the nearest hospital now.",
    },
  ],
};
