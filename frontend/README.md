# Marky AI Frontend

React-based user interface for the Marky AI autonomous marketing campaign creation system.

## Quick Start

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The frontend will start on `http://localhost:5173` (default Vite port).

### Build for Production

```bash
npm run build
```

Built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Configuration

The frontend connects to the backend API. By default, it expects the API at `http://localhost:3000`.

To change this, create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3000
```

## Features

- **Campaign Creation Form**: Create marketing campaigns with product description, budget, and goals
- **Campaign Results Display**: View complete campaign results including:
  - Campaign brief from Strategist Agent
  - Creative concepts from Creative Agent
  - Copy (captions and CTAs) from Copywriter Agent
  - Media buying results from Media Buyer Agent
  - Complete audit trail of all decisions
- **Real-time Loading States**: Visual feedback during campaign creation
- **Health Status**: Monitor backend and MongoDB connection status
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **React 19**: UI library
- **Vite**: Build tool and dev server
- **CSS**: Custom styling with modern design

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js          # API client for backend communication
│   ├── components/
│   │   ├── CampaignForm.jsx   # Campaign creation form
│   │   ├── CampaignForm.css
│   │   ├── CampaignResults.jsx # Results display component
│   │   └── CampaignResults.css
│   ├── App.jsx                # Main application component
│   ├── App.css                # Main app styles
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── index.html
├── vite.config.js             # Vite configuration
└── package.json
```

## Running Both Frontend and Backend

To run both frontend and backend together:

1. **Terminal 1** (Backend):
   ```bash
   npm start
   ```

2. **Terminal 2** (Frontend):
   ```bash
   npm run frontend
   ```

Or from the root directory, use the convenience scripts:

```bash
# Install all dependencies (backend + frontend)
npm run full-install

# Start backend
npm start

# In another terminal, start frontend
npm run frontend
```

Then open `http://localhost:5173` in your browser.
