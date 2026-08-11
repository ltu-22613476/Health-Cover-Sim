# HealthCoverSim

Private Health Insurance Quote Simulator my submission for Assignment 1 CSE5006.

This is my full-stack quote simulator for the subject. It lets a user create, view, edit, and
delete insurance quote records, and for each quote it works out an estimated monthly and yearly
premium with a plain-English breakdown of how that number was reached.

As set out in the assignment brief, this is a learning simulator only it isn't meant to give
financial advice or match any real insurer's pricing.

## Tech stack

- **Frontend:** React (Vite) + react-router-dom
- **Backend:** Node.js + Express
- **Database:** SQLite, via Node's built-in `node:sqlite` module
- **Styling:** plain CSS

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

The frontend runs at `http://localhost:5173` open that in a browser to use the app.

## AI use

I used Gemini to brainstorm the ideas behind the formulas for calculating the LHC loading,
the hospital premium, and the extras premium, before I implemented that logic myself. I also
used Claude to add test cases that verify the logic and functionality of the code.
