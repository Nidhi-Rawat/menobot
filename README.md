# MenoBot

A menstrual health web app that shows the reason behind every result.

## The problem

Many period apps show a date or a tip without saying where it came from. MenoBot uses simple, visible rules. Every result has a "Why am I seeing this?" link with the rule and your own numbers, and the app tests its own past predictions and shows how far off they were.

MenoBot gives general information. It is not medical advice, not a diagnosis, and not a method of contraception.

## Features

- **Accounts:** register, log in, log out, delete your account and all its data.
- **Period log:** start and end dates, a cycle calendar, and the current phase.
- **Prediction:** last start date + average gap between starts, with a date range that is wider for irregular cycles.
- **Self-check:** hides each past cycle, predicts it from earlier ones, and shows the average error in days.
- **Pain log:** a score out of 10 (MenoBot's own score, not a medical scale), with advice and yoga videos for mild, moderate and severe pain.
- **Meals:** ideas matched to the phase, food region and diet. No AI.
- **PCOS awareness:** notes five signs worth telling a doctor about.
- **Chat:** warning signs get a fixed "see a doctor" message before any AI is used. Other questions go to an AI model on Groq, only after you agree.

## How it is built

```
React page -> src/services/api.js -> Express route -> controller -> rule -> repository -> PostgreSQL
                                                          |
                                                          +-> Groq (chat only, after the safety check)
```

| Part | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | PostgreSQL with plain SQL (`pg`) |
| Tests | Node's built-in test runner, with PGlite as a temporary PostgreSQL |

| Folder | What is inside |
|---|---|
| `backend/rules` | Health rules as pure functions: no database, no Express, no AI |
| `backend/config/healthRules.js` | Every threshold in one place |
| `backend/repositories` | All SQL |
| `backend/db/migrations` | Table definitions |
| `frontend/menobot/src` | Pages and components |

## Run it on your computer

You need Node.js 22 or newer.

**1. Backend**

```powershell
cd backend
npm install
```

Copy `.env.example` to `.env` and fill it in:

| Name | Value |
|---|---|
| `PORT` | `5000` |
| `DATABASE_URL` | A PostgreSQL connection string, for example from Neon |
| `GROQ_API_KEY` | A Groq key. Optional: without it only the AI chat is off |

No hosted database yet? Run `npm run db:local` in its own terminal and use the `DATABASE_URL` it prints.

```powershell
npm run migrate
npm run seed
npm start
```

`npm run seed` is optional. It adds the demo account.

**2. Frontend**, in a second terminal

```powershell
cd frontend/menobot
npm install
npm run dev
```

Open http://localhost:5173.

## Demo account

Use the demo button on the login page, or `demo@menobot.example` / `demo-menobot`. All its data is **synthetic** (made up), and the account is read-only.

## Tests

```powershell
cd backend
npm test
npm run test:hosted
npm run accuracy
```

`npm test` uses a temporary local database. `npm run test:hosted` runs the same tests on the server in `DATABASE_URL`, in temporary databases that are removed afterwards.

`npm run accuracy` compares three prediction methods on **synthetic** cycles. The same seed always gives the same numbers:

| Synthetic group | Plain average | Weighted average | Median |
|---|---|---|---|
| Regular (varies about 1.5 days) | 1.3 | 1.4 | 1.4 |
| Slightly irregular (about 4 days) | 3.6 | 3.7 | 3.6 |
| Irregular (about 8 days) | 7 | 7.4 | 7.3 |

Numbers are the average error in days. They describe made-up data, not real people, and are not clinical accuracy.

## Limitations

- Dates, phases and fertile days are estimates from a calendar. Real ovulation can be earlier or later.
- A forgotten period looks like one long cycle and shifts the average.
- Thresholds come from public health pages but have not been reviewed by a doctor. See `docs/DECISIONS.md`.
- The safety check looks for words in English and Hinglish. It can miss a warning sign or react to a harmless message.
- AI answers can be wrong.
- There is no email check at sign-up and no password reset yet.
