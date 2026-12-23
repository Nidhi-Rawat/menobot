# Decisions

## To confirm with guide

These values are in `backend/config/healthRules.js` and `backend/config/redFlags.js`. No doctor has reviewed them.

| Rule | Value | Where it comes from |
|---|---|---|
| Irregular cycle | A gap under 21 or over 35 days, in the last 6 gaps | [NHS: irregular periods](https://www.nhs.uk/conditions/irregular-periods/) |
| Default cycle length | 28 days | [NHS: periods](https://www.nhs.uk/conditions/periods/) |
| Long period | More than 7 days: suggest a doctor | [NHS: irregular periods](https://www.nhs.uk/conditions/irregular-periods/) |
| Default period length | 5 days | Our choice inside the NHS range of 2 to 7 days |
| Period late now (PCOS page) | More than 35 days since the last start, or more than your usual cycle if that is longer | Our choice, from the same NHS range |
| Missed period in the past | A gap over 90 days (then not also counted as irregular) | Our reading of "missed your period 3 times in a row" on [NHS: missed periods](https://www.nhs.uk/conditions/missed-or-late-periods/) |
| Pain categories | Under 4 mild, 4 to under 7 moderate, 7 and over severe | [NIH Pain Consortium scale](https://webarchive.library.unt.edu/eot2008/20090113170717/http:/painconsortium.nih.gov/pain_scales/NumericRatingScale.pdf). It was made for a direct 0-10 pain rating, not for our combined score |
| Pain score formula | 40% cramps, 20% each mood, tiredness and flow | Already in the project. No medical source found, so the app labels it "MenoBot's own score, not a medical scale" |
| Ovulation estimate | Cycle length minus 14 (day 14 of 28) | Common estimate, matches [NHS: fertility in the cycle](https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/) for 28 days |
| Ovulation phase | 1 day either side of the estimate | Our choice |
| Fertile days | 5 days before ovulation to 1 day after | [Johns Hopkins](https://www.hopkinsmedicine.org/health/wellness-and-prevention/calculating-your-monthly-fertility-window). Seen in a search result; the page blocked our automated check, so please open it once |
| PCOS signs | The 5 signs in the project report | [NHS: PCOS, now PMOS](https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/) lists similar symptoms |
| PCOS message gets stronger | At 2 or more signs | Our choice, still to confirm with guide. It is not a diagnostic rule |
| Phase to nutrient | Iron, protein, antioxidants, calcium and magnesium | Project report |

**Red flags** use these pages: [heavy periods](https://www.nhs.uk/conditions/heavy-periods/), [period pain](https://www.nhs.uk/conditions/period-pain/), [ectopic pregnancy](https://www.nhs.uk/conditions/ectopic-pregnancy/), [toxic shock syndrome](https://www.nhs.uk/conditions/toxic-shock-syndrome/). The Tele-MANAS number 14416 is from the [Ministry of Health](https://pib.gov.in/PressReleasePage.aspx?PRID=1866498).

**Yoga videos** were opened on 24 December 2026: the title, channel and that they play were checked. Nobody has watched them fully or checked them medically.

## Choices made while building

| Choice | Why |
|---|---|
| Sessions in the database, not JWT | Logout really ends the session. The browser cookie holds a random token; the database holds only its hash |
| In 15 minutes: 5 wrong logins per email and address, 20 per address, 50 per email from everywhere | Kept in the database, because serverless instances do not share memory |
| Average of the last 6 gaps | Old cycles stop affecting the result |
| Range: at least 1 day, or how much the last gaps vary; 5 days either side when there are fewer than 3 gaps | Irregular cycles must look less certain |
| A late period stays "late" | The old code silently jumped to the next cycle |
| Pain score, phase and prediction are never stored | They are calculated on each request, so they cannot go out of date |
| One symptom entry per day | Saving again updates that day |
| Age and photo removed from the profile | Nothing used them, so we do not collect them |
| 30 AI questions per user per hour | Protects the Groq quota. Counted before the AI is called |
| Demo account is read-only and cannot chat | Its password is public |
| PGlite for tests and local development | A real PostgreSQL engine without installing one |
| Old MongoDB entries were not moved | They had no owner, so they cannot be given to one user safely. They stay in the local MongoDB (confirmed by Nidhi) |
