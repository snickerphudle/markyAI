# Marky AI - Autonomous Marketing Team

**MongoDB Agentic Orchestration and Collaboration Hackathon MVP**

A multi-agent system that generates complete marketing campaigns through agent collaboration via MongoDB Atlas.

## 🎯 Core Features

### Multi-Agent Collaboration
- **Campaign Strategist Agent**: Analyzes brand context, creates campaign brief
- **Creative Agent**: Generates 3 creative concepts, selects best
- **Copywriting Agent**: Writes caption variants and CTAs
- **Media Buyer Agent**: x402-style flow (discover → negotiate → purchase → audit)

### MongoDB as System-of-Record
- All agent communication happens through MongoDB (no direct message passing)
- Complete audit trail of all decisions and transactions
- Context is summarized and stored for token efficiency

### Agentic Decision-Making
- Agents make autonomous decisions based on campaign goals
- Media buyer negotiates prices and handles payment failures
- Full transaction logging for transparency

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in:

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/marky-ai
OPENAI_API_KEY=sk-your-key-here
PORT=3000
```

### 3. Install Frontend Dependencies

```bash
npm run frontend:install
# or run full install for both backend and frontend
npm run full-install
```

### 4. Run Server

**Backend only:**
```bash
npm start
# or for development with auto-reload
npm run dev
```

**Frontend (in separate terminal):**
```bash
npm run frontend
```

The frontend will be available at `http://localhost:5173` and will connect to the backend API at `http://localhost:3000`.

**Both together:**
- Terminal 1: `npm start` (backend on port 3000)
- Terminal 2: `npm run frontend` (frontend on port 5173)

## 🎨 Web UI

A modern React-based web interface is included for easy campaign creation and viewing results.

### Features
- **Intuitive Campaign Creation Form**: Enter product details, budget, and goals
- **Complete Results Display**: View all agent outputs organized in tabs:
  - Overview: Campaign summary
  - Campaign Brief: Strategist's analysis
  - Creative: Concepts and selected creative
  - Copy: Captions and CTAs
  - Media Buying: Purchase details and impressions
  - Audit Trail: Complete transaction history
- **Real-time Status**: See health status of backend and MongoDB
- **Loading States**: Visual feedback during campaign creation (15-30 seconds)

### Access the UI

1. Start the backend: `npm start`
2. Start the frontend: `npm run frontend` (in a separate terminal)
3. Open `http://localhost:5173` in your browser

## 📡 API Endpoints

The backend API can also be used directly:

### Create Campaign (Full Orchestration)

```bash
POST /api/campaign/create
Content-Type: application/json

{
  "productDescription": "Organic handmade soap with lavender and shea butter",
  "brandWebsite": "https://example.com",
  "budget": 1000,
  "goal": "awareness"
}
```

This endpoint:
1. Creates campaign in MongoDB
2. Runs all 4 agents sequentially
3. Returns complete campaign with creative, copy, and media buying results

### Get Campaign

```bash
GET /api/campaign/:campaignId
```

Returns complete campaign data from MongoDB including audit trail.

### Health Check

```bash
GET /api/health
```

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│              Express API (index.js)                 │
│                                                     │
│  POST /api/campaign/create                          │
│         ↓                                           │
│  Orchestrator                                       │
└─────────────────────────────────────────────────────┘
         │
         ├─→ Campaign Strategist Agent
         │   └─→ Writes brief to MongoDB
         │
         ├─→ Creative Agent
         │   └─→ Reads brief, writes concepts to MongoDB
         │
         ├─→ Copywriting Agent
         │   └─→ Reads brief + creative, writes copy to MongoDB
         │
         └─→ Media Buyer Agent
             ├─→ Discovers services (marketplace)
             ├─→ Gets quote
             ├─→ Negotiates price
             ├─→ Processes payment
             └─→ Logs all events to MongoDB
```

### MongoDB Collections

- `campaigns`: Brand input + campaign brief
- `creatives`: Creative concepts + selection
- `copies`: Captions and CTAs
- `transactions`: Audit trail of media buying flow
- `transaction_summaries`: Final transaction result

## 🎨 Agent Roles

### 1. Campaign Strategist
- **Input**: Brand context (product, website, budget, goal)
- **Output**: Campaign brief (audience, positioning, angle, messaging, metrics)
- **Storage**: Updates `campaigns` collection

### 2. Creative Agent
- **Input**: Reads campaign brief from MongoDB
- **Output**: 3 creative concepts + selected best concept
- **Storage**: Creates `creatives` collection document

### 3. Copywriting Agent
- **Input**: Reads campaign brief + selected creative from MongoDB
- **Output**: 3 caption variants + 3 CTA variants
- **Storage**: Creates `copies` collection document

### 4. Media Buyer Agent
- **Input**: Reads campaign brief + budget from MongoDB
- **Process**:
  1. Discovers available media services (mock marketplace)
  2. AI selects best service based on goal
  3. Gets quote from marketplace
  4. Negotiates price if needed (x402-style)
  5. Processes payment (with retry on failure)
  6. Logs all events to MongoDB audit trail
- **Storage**: Creates `transactions` + `transaction_summaries` documents

## 💡 Key Design Decisions

1. **No Direct Agent Communication**: Agents only communicate via MongoDB to simulate token limits and realistic agent architectures.

2. **Summarized Context**: Each agent reads summarized context from MongoDB, not full previous agent outputs.

3. **x402-Style Flow**: Media buying follows discover → quote → negotiate → purchase → handle failure → log pattern.

4. **Mock Marketplace**: Simulated marketplace with realistic negotiation and payment logic.

5. **Complete Audit Trail**: Every decision is logged to MongoDB for transparency and debugging.

## 🧪 Example Request

```bash
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Premium organic skincare products",
    "brandWebsite": "https://skincarebrand.com",
    "budget": 2500,
    "goal": "CTR"
  }'
```

## 📝 Notes

- This is a **hackathon MVP** optimized for demo-readiness
- Payment processing is **simulated** (no real payments)
- Marketplace services are **mocked** for demonstration
- Focus is on **agent orchestration** and **MongoDB integration**, not production polish

## 🏆 Hackathon Criteria Met

✅ **Multi-agent collaboration**: 4 distinct agents working together  
✅ **Clear agent roles**: Explicit responsibilities per agent  
✅ **MongoDB Atlas as system-of-record**: All context stored in MongoDB  
✅ **Agentic decision-making**: Agents make autonomous decisions  
✅ **Budget negotiation**: Media buyer negotiates prices  
✅ **Simulated payments**: x402-style flow with failure handling  
✅ **Complete audit trail**: All events logged to MongoDB  
