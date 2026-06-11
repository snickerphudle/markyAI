# lifedeck

A cozy, local-first quote collecting app for saving the lines you want to revisit.

## What it does

- Save quotes with author, source, mood, and comma-separated tags
- Browse the deck with search, mood filters, and favorites
- Draw a quote card from the current view
- Favorite or remove cards as your collection changes
- Persist the deck in the browser with `localStorage`

## Run the app

Install dependencies from the repo root:

```bash
npm run full-install
```

Start the frontend:

```bash
npm run frontend
```

The app runs at `http://localhost:5173`.

## Build and check

```bash
npm run frontend:build
cd frontend && npm run lint
```

## Tech stack

- React 19
- Vite 7
- Plain CSS

The quote deck lives entirely in the frontend and does not require the legacy backend service to run.
