# Marky AI - Complete Usage & Testing Guide

## 🎯 What This System Does

**Marky AI** is an autonomous marketing campaign creation system. You give it a product description, budget, and goal, and it uses **4 AI agents** working together to create a complete marketing campaign:

1. **Campaign Strategist** - Creates a marketing brief
2. **Creative Agent** - Generates 3 creative concepts and selects the best one
3. **Copywriter** - Writes captions and call-to-action (CTA) text
4. **Media Buyer** - Discovers, negotiates, and "purchases" advertising services

All agents communicate **only through MongoDB** (no direct messages), simulating a real multi-agent system.

---

## 📋 How It Works (Architecture)

### High-Level Flow

```
You (API Request)
  ↓
Express Server (index.js)
  ↓
Creates Campaign in MongoDB
  ↓
Orchestrator runs 4 agents sequentially:
  ↓
Agent 1: Strategist
  ├─ Reads product info from MongoDB
  ├─ Uses OpenAI to create campaign brief
  └─ Writes brief back to MongoDB
  ↓
Agent 2: Creative
  ├─ Reads brief from MongoDB
  ├─ Uses OpenAI to generate 3 concepts
  └─ Writes concepts + selection to MongoDB
  ↓
Agent 3: Copywriter
  ├─ Reads brief + selected creative from MongoDB
  ├─ Uses OpenAI to write captions/CTAs
  └─ Writes copy to MongoDB
  ↓
Agent 4: Media Buyer
  ├─ Reads brief + budget from MongoDB
  ├─ Discovers available services (mock marketplace)
  ├─ AI selects best service
  ├─ Gets quote, negotiates price
  ├─ Processes payment (with retry on failure)
  └─ Logs everything to MongoDB audit trail
  ↓
Returns complete campaign with all results
```

### Key Design Features

- **No Direct Agent Communication**: Agents only read/write to MongoDB (simulates token limits and realistic architectures)
- **Sequential Execution**: Agents run one after another, each building on previous work
- **Complete Audit Trail**: Every decision is logged to MongoDB for transparency
- **Mock Marketplace**: Media buying uses a simulated marketplace with realistic negotiation logic

---

## 🚀 Step-by-Step: How to Use It

### Step 1: Start the Server

```bash
npm start
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║   Marky AI - Autonomous Marketing Team                ║
║   MongoDB Agentic Orchestration Hackathon MVP         ║
╚═══════════════════════════════════════════════════════╝

🚀 Server running on http://localhost:3000
📡 API endpoints:
   POST   /api/campaign/create
   GET    /api/campaign/:campaignId
   GET    /api/health
   GET    /

✅ Environment variables validated
```

### Step 2: Test Health Endpoint

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "mongodb": "connected"
}
```

### Step 3: Create Your First Campaign

**Option A: Using the example script**
```bash
chmod +x example-request.sh
./example-request.sh
```

**Option B: Using curl directly**
```bash
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Premium organic handmade soap with lavender and shea butter. Perfect for sensitive skin, cruelty-free, and sustainably sourced.",
    "brandWebsite": "https://pureluxesoap.com",
    "budget": 2500,
    "goal": "awareness"
  }' | jq '.'
```

**Option C: Using a JSON file**
```bash
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d @campaign-request.json | jq '.'
```

Create `campaign-request.json`:
```json
{
  "productDescription": "Wireless noise-canceling headphones with 30-hour battery life",
  "brandWebsite": "https://audioshop.com",
  "budget": 5000,
  "goal": "CTR"
}
```

### Step 4: Watch the Magic Happen! ✨

When you create a campaign, you'll see output like this in your terminal:

```
📝 Campaign created: camp_abc123

🚀 Starting campaign orchestration for: camp_abc123
============================================================

📋 Step 1/4: Campaign Strategist Agent
[Strategist Agent] Starting for campaign: camp_abc123
[Strategist Agent] ✓ Campaign brief written to MongoDB

🎨 Step 2/4: Creative Agent
[Creative Agent] Starting for campaign: camp_abc123
[Creative Agent] ✓ Creative concepts written to MongoDB

✍️  Step 3/4: Copywriting Agent
[Copywriter Agent] Starting for campaign: camp_abc123
[Copywriter Agent] ✓ Copy written to MongoDB

💰 Step 4/4: Media Buyer Agent
[Media Buyer Agent] Starting for campaign: camp_abc123
[Media Buyer] Discovering available media services...
[Media Buyer] Selected service: service_1 (Premium Instagram Ads...)
[Media Buyer] Requesting quote from marketplace...
[Media Buyer] Quote received: $3125
[Media Buyer] Negotiating price...
[Media Buyer] Counter-offer: $2812 (accepted: true)
[Media Buyer] Processing payment...
[Media Buyer] ✓ Payment processed successfully

============================================================
✅ Campaign orchestration completed in 15432ms
============================================================
```

### Step 5: Get the Complete Campaign Response

The API returns a JSON response with everything:

```json
{
  "success": true,
  "campaignId": "camp_abc123",
  "campaign": {
    "input": {
      "productDescription": "...",
      "budget": 2500,
      "goal": "awareness"
    },
    "brief": {
      "targetAudience": "Health-conscious millennials...",
      "positioning": "Luxury organic skincare...",
      "campaignAngle": "Focus on sustainability...",
      "keyMessaging": "...",
      "successMetrics": "..."
    },
    "status": "completed"
  },
  "creative": {
    "concepts": [
      {
        "id": "concept_1",
        "concept": "Carousel showing product ingredients...",
        "format": "carousel",
        "rationale": "..."
      },
      // ... 2 more concepts
    ],
    "selected": {
      "id": "concept_2",
      "concept": "...",
      "format": "video"
    },
    "selectionRationale": "Video format best for awareness..."
  },
  "copy": {
    "captions": [
      "Caption variant 1...",
      "Caption variant 2...",
      "Caption variant 3..."
    ],
    "ctas": [
      "Shop Now",
      "Learn More",
      "Get Started"
    ]
  },
  "mediaBuying": {
    "selectedService": "Premium Instagram Ads",
    "finalPrice": 2812,
    "impressions": 150000,
    "status": "purchased"
  },
  "auditTrail": [
    {
      "type": "discover",
      "timestamp": "2026-01-15T10:00:00Z",
      "data": { ... }
    },
    {
      "type": "quote_received",
      "timestamp": "2026-01-15T10:00:15Z",
      "data": { ... }
    },
    // ... more events
  ],
  "orchestration": {
    "duration": 15432,
    "stepsCompleted": 4
  }
}
```

### Step 6: Retrieve Campaign Later

Use the `campaignId` from the response:

```bash
curl http://localhost:3000/api/campaign/camp_abc123 | jq '.'
```

This fetches all campaign data from MongoDB (same structure as above).

---

## 🧪 Testing Guide

### Test 1: Basic Campaign Creation

```bash
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Test product",
    "budget": 1000,
    "goal": "awareness"
  }' | jq '.success, .campaignId'
```

Expected: `true` and a campaign ID

### Test 2: Validation - Missing Required Fields

```bash
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Test product"
  }' | jq '.error'
```

Expected: Error message about missing fields

### Test 3: Different Campaign Goals

Test with different goals to see how agents adapt:

```bash
# Awareness goal
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "New fitness app",
    "budget": 2000,
    "goal": "awareness"
  }' | jq '.campaign.brief.successMetrics'

# CTR goal
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "New fitness app",
    "budget": 2000,
    "goal": "CTR"
  }' | jq '.campaign.brief.successMetrics'

# Conversions goal
curl -X POST http://localhost:3000/api/campaign/create \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "New fitness app",
    "budget": 2000,
    "goal": "conversions"
  }' | jq '.campaign.brief.successMetrics'
```

### Test 4: Health Check

```bash
curl http://localhost:3000/api/health | jq '.'
```

### Test 5: Invalid Campaign ID

```bash
curl http://localhost:3000/api/campaign/invalid_id | jq '.error'
```

Expected: "Campaign not found"

### Test 6: Root Endpoint

```bash
curl http://localhost:3000/ | jq '.'
```

Shows available endpoints.

---

## 📊 Understanding the Response Data

### Campaign Object
- **input**: Your original request (product, budget, goal)
- **brief**: Strategist's campaign strategy
- **status**: Current campaign status

### Creative Object
- **concepts**: Array of 3 creative concepts generated
- **selected**: The best concept chosen by AI
- **selectionRationale**: Why this concept was selected

### Copy Object
- **captions**: 3 different caption variations
- **ctas**: 3 call-to-action options

### Media Buying Object
- **selectedService**: Which ad service was chosen
- **finalPrice**: Negotiated price
- **impressions**: Estimated impressions for the budget
- **status**: Purchase status

### Audit Trail
Array of all events during media buying:
- `discover`: Services discovered
- `quote_received`: Initial quote
- `negotiation`: Price negotiations
- `payment`: Payment attempts and results

---

## 🔍 Monitoring & Debugging

### Check Server Logs

The server outputs detailed logs for each agent step. Watch for:
- ✓ Success messages
- ❌ Error messages
- Timing information

### Check MongoDB

All data is stored in MongoDB Atlas. Collections:
- `campaigns`: Campaign briefs
- `creatives`: Creative concepts
- `copies`: Written copy
- `transactions`: Media buying audit trail
- `transaction_summaries`: Final transaction results

### Common Issues

**Issue**: "MongoDB connection error"
- **Fix**: Check your `MONGODB_URI` in `.env` and ensure your IP is whitelisted in MongoDB Atlas

**Issue**: "OpenAI API error"
- **Fix**: Verify your `OPENAI_API_KEY` is valid and has credits

**Issue**: "Campaign creation failed"
- **Fix**: Check server logs for specific error messages

---

## 💡 Tips & Best Practices

1. **Use descriptive product descriptions**: More context = better campaign brief
2. **Set realistic budgets**: Media buyer needs sufficient budget for services
3. **Choose appropriate goals**: "awareness", "CTR", or "conversions"
4. **Save campaign IDs**: Use them to retrieve campaigns later
5. **Check audit trail**: See how media buyer made decisions

---

## 🎨 Example Campaign Ideas

Try these to see different agent behaviors:

**E-commerce Product:**
```json
{
  "productDescription": "Sustainable bamboo toothbrushes, biodegradable handles, soft bristles",
  "budget": 3000,
  "goal": "conversions"
}
```

**SaaS Product:**
```json
{
  "productDescription": "Project management tool for remote teams with AI-powered task prioritization",
  "brandWebsite": "https://taskmaster.io",
  "budget": 5000,
  "goal": "awareness"
}
```

**Local Business:**
```json
{
  "productDescription": "Artisanal coffee roastery, single-origin beans, organic certification",
  "brandWebsite": "https://beanbrothers.com",
  "budget": 1500,
  "goal": "CTR"
}
```

---

## 🔗 API Reference

### POST /api/campaign/create
Creates a campaign and runs full orchestration.

**Request Body:**
```json
{
  "productDescription": "string (required)",
  "brandWebsite": "string (optional)",
  "budget": "number (required)",
  "goal": "string (required) - one of: awareness, CTR, conversions"
}
```

**Response:** Complete campaign object with all agent outputs

### GET /api/campaign/:campaignId
Retrieves existing campaign from MongoDB.

**Response:** Same structure as create endpoint

### GET /api/health
Health check for server and MongoDB connection.

**Response:**
```json
{
  "status": "healthy" | "unhealthy",
  "mongodb": "connected" | "disconnected"
}
```

---

That's it! You're ready to use Marky AI to create marketing campaigns automatically. 🚀
