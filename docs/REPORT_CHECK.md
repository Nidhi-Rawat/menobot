# Report claims compared with the app

This compares the main claims of the project report with the app. The report file itself is not in this repository, so FR-01 to FR-22 still need a line-by-line check against it.

## Now true

| Claim | Where |
|---|---|
| PostgreSQL | `backend/db/migrations` |
| Register, login, private data | `backend/services/authService.js`, tested in `test/privacy.test.js` |
| Period start and end dates | Periods page |
| Prediction by plain average | `backend/rules/cycle.js` |
| Meals from phase-to-diet rules | `backend/rules/meals.js`. AI may add dishes inside the group that the rules choose |
| Yoga suggestions with videos | `backend/content/yoga.js` |
| PCOS awareness alert | `backend/rules/pcos.js` |
| Chatbot refers risky questions to a doctor | `backend/rules/redFlags.js` |
| Chat history saved | `chat_messages` table |
| Unit tests | `backend/test`. They do not use the report's UT-xx numbers yet |

## Not true yet

| Claim or expectation | Status |
|---|---|
| The app is online | Not deployed yet (Part 3) |
| Any clinical or real-user accuracy | We have none. Only synthetic data was tested |
| Thresholds approved by a medical expert | Not done. See `docs/DECISIONS.md` |
