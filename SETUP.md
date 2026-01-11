# Quick Setup Guide

## 1. Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend (optional, for UI):**
```bash
npm run frontend:install
```

**Or install both at once:**
```bash
npm run full-install
```

## 2. Create `.env` File

Create a `.env` file in the root directory with:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/marky-ai?retryWrites=true&w=majority
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=3000
```

**Important:**
- Get your MongoDB Atlas connection string from https://cloud.mongodb.com
- Get your OpenAI API key from https://platform.openai.com/api-keys
- The database name (`marky-ai`) will be created automatically if it doesn't exist

## 3. Start the Server

### Option A: Backend Only (API)

```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### Option B: With Web UI (Recommended)

**Terminal 1 - Backend:**
```bash
npm start
```

**Terminal 2 - Frontend:**
```bash
npm run frontend
```

Then open `http://localhost:5173` in your browser to use the web interface.

The frontend will automatically connect to the backend API at `http://localhost:3000`.

## 4. Test the API

```bash
# Health check
curl http://localhost:3000/api/health

# Create a campaign (full orchestration)
./example-request.sh

# Or manually:
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Organic handmade soap",
    "budget": 1000,
    "goal": "awareness"
  }'
```

## 5. Verify MongoDB Collections

After running a campaign, check your MongoDB Atlas dashboard. You should see:
- `campaigns` collection
- `creatives` collection  
- `copies` collection
- `transactions` collection
- `transaction_summaries` collection

## Troubleshooting

- **MongoDB connection error**: Check your connection string and network access in Atlas
- **OpenAI API error**: Verify your API key has credits
- **Port already in use**: Change PORT in `.env` or kill the process using port 3000
