# HealthCoverSim

Private Health Insurance Quote Simulator — my submission for Assignment 1, CSE3CWA / CSE5006.

This is my full-stack quote simulator for the subject. It lets a user create, view, edit, and
delete insurance quote records, and for each quote it works out an estimated monthly and yearly
premium with a plain-English breakdown of how that number was reached. I've kept a build log of
the decisions I made along the way in [NOTES.md](NOTES.md), in case it's useful context.

As set out in the assignment brief, this is a learning simulator only — it isn't meant to give
financial advice or match any real insurer's pricing.

## Tech stack

- **Frontend:** React (Vite) + react-router-dom
- **Backend:** Node.js + Express
- **Database:** SQLite, via Node's built-in `node:sqlite` module
- **Styling:** plain CSS

## Prerequisites

- **Node.js 22.5 or later.** I used `node:sqlite`, a module built into Node itself, for the
  database. This avoids the native-compilation step (`node-gyp` / Visual Studio Build Tools)
  that packages like `better-sqlite3` normally need — but it does mean an older Node version
  won't run the backend. You can check your version with `node -v`. If you're unsure whether
  it's supported, `node -e "console.log(require('node:sqlite'))"` should print without an error
  (a small `ExperimentalWarning` is expected and fine).

## How to install and run it

Two servers, run in separate terminals from the project root:

```bash
cd backend
npm install
npm start
```

The backend runs at `http://localhost:4000`.

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` — open that in a browser to use the app.

## How the database is created

There's no manual setup step. `backend/init.sql` defines the `quotes` table, and `backend/db.js`
opens `backend/healthcoversim.db` — creating it if it doesn't already exist — and runs
`init.sql` against it every time the backend starts (using `CREATE TABLE IF NOT EXISTS`, so it's
safe to run repeatedly). The database file is git-ignored, so a fresh clone gets a fresh, empty
database automatically the first time you run `npm start`.

## Running the tests

```bash
cd backend
npm test
```

This runs 10 tests through Node's built-in test runner (`node --test`, so I didn't need to add a
test framework as a dependency): 5 unit tests on the pricing engine
(`lib/pricing.test.js`) and 5 API integration tests (`routes/quotes.test.js`), the latter run
against an in-memory SQLite database so they never touch real data.

## How the quote calculation works

I kept all the calculation logic in one place: `backend/lib/pricing.js` (`calculateQuote`), a
pure function with no database or network access — it takes a quote's stored inputs and returns
the full breakdown. Both the API and every page in the frontend go through this same function,
so a quote's numbers can never disagree between the list page, the detail page, and the edit
page.

Here's how it works, step by step:

1. **Hospital and extras premiums are looked up separately**, from fixed per-adult, per-month
   price tables (Hospital: None/Basic/Bronze/Silver/Gold → $0/$90/$120/$160/$220. Extras:
   None/Basic/Standard/Premium → $0/$25/$45/$70).
2. **Lifetime Health Cover (LHC) loading** is worked out per applicant and applied only to the
   hospital premium: `(age − 30) × 2%`, but only when that applicant's cover history is `"No"`
   *and* they're older than 30 *and* hospital cover isn't `"None"`. History `"Yes"` always means
   0% loading; history `"Not sure"` also means 0% loading, but I show a warning that the quote
   may be inaccurate, since the loading genuinely can't be known in that case.
3. **Hospital total** is the sum of each adult's loaded hospital premium. **Extras total** is
   just the flat extras price × number of adults — extras are never loaded, only hospital cover
   is.
4. **Monthly premium** = hospital total + extras total + the $30 family fee (if it's a Family
   quote).
5. **Yearly premium (before discount)** = monthly premium × 12.
6. **Yearly premium (after discount)** is only calculated when payment frequency is Yearly:
   yearly-before × (1 − annual discount%). Monthly payers never see a discounted figure — that's
   deliberate, since the discount only exists as an incentive for paying a year up front.

I checked this against the worked example given in the assignment brief (Family cover, ages
40/35, Silver hospital, Standard extras, 5% yearly discount), and it reproduces the numbers
exactly: $472.00 monthly, $5,664.00 yearly before discount, $5,380.80 yearly after discount.

## How Family cover is calculated

Family cover counts **2 adults** for pricing purposes — the same as Couple cover — plus a flat
**$30/month family upgrade fee**, which gets added automatically once cover type is set to
Family. I don't collect children's ages or price them individually: the $30 fee is the only cost
attributed to dependents, covering them under the one policy without needing per-child data.
Both adults still get their own independent LHC loading worked out from their own age and cover
history, exactly as they would under Couple cover.

## What AI helped with

I used Claude Code (Anthropic's AI coding assistant) quite heavily while building this project —
it helped with scaffolding the project, writing the pricing calculation logic, building the
Express API and its validation, the React frontend and its styling, the automated test suite,
and testing everything end-to-end in a browser (including reproducing the worked example from
the brief and checking edge cases like the LHC loading age boundary, the "Not sure" history
warning, and that the backend rejects invalid input even when it's sent straight to the API,
bypassing the frontend). My own contribution was directing that work, reviewing what it produced,
and going through `backend/lib/pricing.js` step by step until I could explain the calculation
logic myself — the walkthrough above reflects that understanding, not just a copy of the code
comments. My full build log, including the reasoning behind specific decisions, is in
[NOTES.md](NOTES.md) if you'd like more detail on how the project came together.

## One limitation

The Lifetime Health Cover loading I've implemented is a simplified linear formula
(`(age − 30) × 2%`, uncapped) that applies the moment hospital cover is taken out without prior
cover. The real Australian LHC scheme caps the loading and removes it entirely after 10 years of
continuous hospital cover — I haven't modelled either of those, so in my simulator the loading
for an older applicant with no prior cover can grow unrealistically large and never decreases
over time, unlike the real-world policy it's simulating.

## Project structure

```
HealthCoverSim/
├── NOTES.md              Build log and design decisions
├── backend/
│   ├── init.sql            Database schema
│   ├── db.js                 SQLite connection, runs init.sql on startup
│   ├── app.js                 Express app (routes, middleware)
│   ├── server.js               Starts the HTTP server
│   ├── lib/
│   │   ├── pricing.js            Quote calculation (calculateQuote)
│   │   ├── pricing.test.js        Pricing engine tests
│   │   └── validation.js           Input validation rules
│   └── routes/
│       ├── quotes.js               CRUD endpoints (/api/quotes)
│       └── quotes.test.js           API integration tests
└── frontend/
    └── src/
        ├── api.js                    Backend API client
        ├── validate.js                 Client-side validation (mirrors backend)
        ├── components/
        │   ├── QuoteForm.jsx             Shared create/edit form
        │   └── QuoteExplanation.jsx        Premium breakdown display
        └── pages/
            ├── QuoteListPage.jsx
            ├── QuoteDetailPage.jsx
            └── QuoteFormPage.jsx
```
