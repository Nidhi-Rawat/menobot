# Decisions

## To confirm with guide

These values are in `backend/config/healthRules.js` and `backend/config/redFlags.js`. No doctor has reviewed them.

| Rule | Value | Where it comes from |
|---|---|---|
| Irregular cycle | A gap under 21 or over 35 days, in the last 6 gaps | [NHS: irregular periods](https://www.nhs.uk/conditions/irregular-periods/) |
| Default cycle length | 28 days | [NHS: periods](https://www.nhs.uk/conditions/periods/) |
| Long period | More than 7 days: suggest a doctor | [NHS: irregular periods](https://www.nhs.uk/conditions/irregular-periods/) |
| Heavy flow | "Heavy" is described with the signs on the NHS page: a pad every 1 to 2 hours, bleeding through to clothes, or clots over 2.5 cm. One day marked heavy in the last period shows the "see a doctor" advice (one day is our choice) | [NHS: heavy periods](https://www.nhs.uk/conditions/heavy-periods/) |
| Get help now for bleeding | A pad soaked every hour | [ACOG: heavy menstrual bleeding](https://www.acog.org/womens-health/faqs/heavy-menstrual-bleeding) |
| Words for spotting, light and medium | See `frontend/menobot/src/utils/options.js` | Our own wording, no medical source |
| New period or same one | Bleeding within 2 days of a period belongs to it. Spotting alone never starts a period. A period without a last day counts as going on for at most 14 days | Our choice |
| Which foods give iron, protein, antioxidants, calcium and magnesium | `backend/content/foods.js` | General nutrition knowledge, not checked by a dietitian |
| Default period length | 5 days | Our choice inside the NHS range of 2 to 7 days |
| Period late now (PCOS page) | More than 35 days since the last start, or more than your usual cycle if that is longer | Our choice, from the same NHS range |
| Missed period in the past | A gap over 90 days (then not also counted as irregular) | Our reading of "missed your period 3 times in a row" on [NHS: missed periods](https://www.nhs.uk/conditions/missed-or-late-periods/) |
| Pain categories | Under 4 mild, 4 to under 7 moderate, 7 and over severe | [NIH Pain Consortium scale](https://webarchive.library.unt.edu/eot2008/20090113170717/http:/painconsortium.nih.gov/pain_scales/NumericRatingScale.pdf). It was made for a direct 0-10 pain rating, not for our combined score |
| Pain score formula | 40% flow, 20% each cramps, mood and tiredness | Chosen by Nidhi on 24 December 2026 (it was 40% cramps). No medical source found. The app labels it "MenoBot's own score, not a medical scale" |
| Severe cramps are never "mild" | Cramps 5 of 5 count as at least moderate. The score itself does not change | Our choice, because flow counts most in the score: cramps 5 with no bleeding would score 3.6, which is mild |
| Doctor advice for strong cramps | Shown from cramps 4 of 5 | The limit is our choice. The advice follows [NHS: period pain](https://www.nhs.uk/conditions/period-pain/) |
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
| 30 AI requests per user per hour | Protects the Groq quota. Counted before the AI is called |
| Demo account is read-only and cannot chat | Its password is public |
| PGlite for tests and local development | A real PostgreSQL engine without installing one |
| Old MongoDB entries were not moved | They had no owner, so they cannot be given to one user safely. They stay in the local MongoDB (confirmed by Nidhi) |
| Accounts are in one database | An account made in the local database did not exist after the move to Neon, so its email looked new. The server now prints which database it uses |
| Register says "You already have an account" | Easier for the user, but it reveals that an email is registered. The attempt limits slow down anyone testing many emails |
| Setup: after "I don't remember", older periods are not asked | A skipped period in the middle would look like one very long cycle |
| Flow scale 1 to 5: none, spotting, light, medium, heavy | One value per day, shared by the daily log and the pain score. Entries from the old slider (1 minimal, 5 severe) keep their number |
| An unlogged day never ends a period | Only "None" on the day after bleeding, or a typed last day, does. "None" on a saved first or last day moves that date by one day |
| A new period is not created without asking | Bleeding between periods would otherwise change the prediction |
| Self-check starts at the 3rd period (was the 5th) | The app already predicts from one gap, so that prediction can be checked too |
| Meals are Indian only; the food region setting is gone | Real dishes with ingredients were wanted. The unused `region` column stays, because removing it deletes data |
| AI may only use foods from `foods.js` | Code can then check every ingredient. A dish with any unknown ingredient, or an unknown word in its name, is refused. So some good dishes are refused too |
| AI dishes are asked for once a day | Faster and uses less of the shared limit of 30 AI requests an hour. After a failure it tries again after 10 minutes |
| One consent for all AI uses, asked again from everyone | The old consent was only about chat |
| An AI explanation is refused if it has a number that code did not calculate, or names an illness | AI can make mistakes. The check cannot catch every wrong sentence |
| The app looks like a tear-off calendar | One idea for every page. Torn strips are past days, pages below are days left, and orange pages are when the next period may start |
| The backend sends the calendar pages | The frontend only draws them, so the dashboard and the monthly calendar cannot disagree |
| Fonts are installed with the app (Literata and Public Sans) | No request goes to an outside font server |
| On a phone, 4 pages are tabs at the bottom and 4 are under "More" | Eight tabs do not fit on a small screen |
| The local database gets one connection, a hosted one gets 5 | PGlite shares one session between connections. Two sign-ups at the same moment once gave one user the other's account. Real PostgreSQL keeps connections apart |
| One Vercel project: static frontend plus one `/api` function | Same address for both, so the login cookie works without CORS. Vercel's newer Services mode is still in beta |
