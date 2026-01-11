# Marky AI - Orchestration Guide

## 🎯 Overview

The orchestration in Marky AI is a **sequential, MongoDB-mediated agent collaboration system**. This means:

1. **4 AI agents** work together to create a complete marketing campaign
2. **Agents run one after another** (not in parallel)
3. **Agents communicate ONLY through MongoDB** (no direct message passing)
4. **Each agent builds on the previous agent's work**

This design simulates real-world multi-agent systems where agents have token limits and must communicate through a shared database (system-of-record).

---

## 📊 High-Level Flow

```
┌─────────────────────────────────────────────────────┐
│           User Makes API Request                     │
│   POST /api/campaign/create                          │
│   { productDescription, budget, goal }              │
└─────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────┐
│      Express Server (src/index.js)                  │
│  1. Validates input                                  │
│  2. Creates campaign document in MongoDB            │
│  3. Calls orchestrator.runCampaignOrchestration()   │
└─────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────┐
│        Orchestrator (src/orchestrator.js)           │
│  Runs 4 agents sequentially:                        │
│                                                      │
│  Step 1: Campaign Strategist Agent                  │
│  Step 2: Creative Agent                             │
│  Step 3: Copywriter Agent                           │
│  Step 4: Media Buyer Agent                          │
│                                                      │
│  Each agent:                                        │
│  - Reads from MongoDB                               │
│  - Uses OpenAI to generate output                   │
│  - Writes back to MongoDB                           │
└─────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────┐
│     Complete Campaign Response                       │
│  Returns all data from MongoDB                       │
└─────────────────────────────────────────────────────┘
```

---

## 🔄 Detailed Orchestration Flow

### Step 0: Campaign Creation (Before Orchestration)

**Location:** `src/index.js` (API endpoint)

```javascript
// User sends POST /api/campaign/create
const campaign = await createCampaign(db, {
  productDescription: "...",
  brandWebsite: "...",
  budget: 2500,
  goal: "awareness"
});
// Creates document in MongoDB campaigns collection
// Status: "pending"
// campaignId: "campaign_1234567890_abc123"
```

**MongoDB State After Step 0:**
```json
{
  "campaignId": "campaign_1234567890_abc123",
  "brandInput": {
    "productDescription": "Premium organic soap...",
    "budget": 2500,
    "goal": "awareness"
  },
  "status": "pending",
  "campaignBrief": null,
  "createdAt": "2026-01-15T10:00:00Z"
}
```

---

### Step 1: Campaign Strategist Agent

**Location:** `src/agents/strategist.js`  
**Orchestrator calls:** `runStrategistAgent(campaignId)`

#### What It Does:
1. **Reads** brand input from MongoDB (`campaigns` collection)
2. **Analyzes** the product, budget, and goal using OpenAI GPT-4o-mini
3. **Creates** a campaign brief with:
   - Target Audience
   - Positioning
   - Campaign Angle
   - Key Messaging
   - Success Metrics
4. **Writes** brief back to MongoDB (`campaigns` collection)

#### Code Flow:
```javascript
// 1. Read from MongoDB
const campaign = await getCampaign(db, campaignId);
const { brandInput } = campaign;
// Gets: productDescription, budget, goal, brandWebsite

// 2. Call OpenAI
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [/* prompt with brand context */],
  temperature: 0.7
});

// 3. Parse response (JSON)
const brief = JSON.parse(response);

// 4. Write back to MongoDB
await updateCampaignBrief(db, campaignId, brief);
// Updates: campaignBrief, status: "brief_ready"
```

#### MongoDB State After Step 1:
```json
{
  "campaignId": "campaign_1234567890_abc123",
  "brandInput": { /* ... */ },
  "campaignBrief": {
    "targetAudience": "Health-conscious millennials...",
    "positioning": "Luxury organic skincare...",
    "campaignAngle": "Sustainability and wellness...",
    "keyMessaging": "Pure, natural ingredients...",
    "successMetrics": "Reach 100K+ people..."
  },
  "status": "brief_ready"
}
```

**Key Design Decision:**  
The Strategist only reads the original brand input, not any other agent's work. It's the first step.

---

### Step 2: Creative Agent

**Location:** `src/agents/creative.js`  
**Orchestrator calls:** `runCreativeAgent(campaignId)`

#### What It Does:
1. **Reads** campaign brief from MongoDB (`campaigns` collection)
2. **Generates** 3 creative concepts using OpenAI
3. **Selects** the best concept based on the campaign goal
4. **Writes** all concepts + selection to MongoDB (`creatives` collection)

#### Code Flow:
```javascript
// 1. Read from MongoDB
const campaign = await getCampaign(db, campaignId);
const { campaignBrief, brandInput } = campaign;
// Gets: brief from Strategist + original input

// 2. Call OpenAI
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [/* prompt with brief context */],
  temperature: 0.8  // Higher for creativity
});

// 3. Parse response
const result = JSON.parse(response);
// Contains: concepts[], selectedConceptId, selectionRationale

// 4. Write to MongoDB (NEW collection: creatives)
await createCreative(db, campaignId, result.concepts);
await updateSelectedCreative(db, campaignId, result.selectedConceptId, result.selectionRationale);
```

#### MongoDB State After Step 2:

**campaigns collection** (unchanged):
```json
{ /* same as Step 1 */ }
```

**creatives collection** (new document):
```json
{
  "campaignId": "campaign_1234567890_abc123",
  "concepts": [
    {
      "id": 1,
      "concept": "Carousel showing ingredients...",
      "format": "carousel",
      "rationale": "Educational approach..."
    },
    {
      "id": 2,
      "concept": "Video of product in use...",
      "format": "video",
      "rationale": "Demonstrates benefits..."
    },
    {
      "id": 3,
      "concept": "Before/after comparison...",
      "format": "carousel",
      "rationale": "Shows transformation..."
    }
  ],
  "selectedConcept": 2,
  "selectionRationale": "Video format best for awareness..."
}
```

**Key Design Decision:**  
The Creative Agent reads the Strategist's brief from MongoDB, not directly from the Strategist. This simulates token limits and realistic architectures.

---

### Step 3: Copywriter Agent

**Location:** `src/agents/copywriter.js`  
**Orchestrator calls:** `runCopywriterAgent(campaignId)`

#### What It Does:
1. **Reads** campaign brief from MongoDB (`campaigns` collection)
2. **Reads** selected creative from MongoDB (`creatives` collection)
3. **Generates** 3 caption variants and 3 CTA variants using OpenAI
4. **Writes** all copy to MongoDB (`copies` collection)

#### Code Flow:
```javascript
// 1. Read from MongoDB (TWO collections)
const campaign = await getCampaign(db, campaignId);
const creative = await getCreative(db, campaignId);

// Gets:
// - campaignBrief (from Strategist)
// - selectedConcept (from Creative Agent)

const selectedConceptData = creative.concepts.find(
  c => c.id === creative.selectedConcept
);

// 2. Call OpenAI with both contexts
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [/* prompt with brief + creative */],
  temperature: 0.8
});

// 3. Parse response
const result = JSON.parse(response);
// Contains: variants[] with caption + CTA pairs

// 4. Write to MongoDB (NEW collection: copies)
await createCopy(db, campaignId, result.variants);
```

#### MongoDB State After Step 3:

**campaigns collection** (unchanged):
```json
{ /* same as Step 1 */ }
```

**creatives collection** (unchanged):
```json
{ /* same as Step 2 */ }
```

**copies collection** (new document):
```json
{
  "campaignId": "campaign_1234567890_abc123",
  "captions": [
    "Transform your skincare routine...",
    "Discover the power of organic ingredients...",
    "Join thousands who've made the switch..."
  ],
  "ctas": [
    "Shop Now",
    "Learn More",
    "Get Started"
  ],
  "variants": [/* detailed variant data */]
}
```

**Key Design Decision:**  
The Copywriter reads from TWO collections (campaigns + creatives), combining the Strategist's brief with the Creative Agent's selected concept. It doesn't get all 3 concepts, only the selected one.

---

### Step 4: Media Buyer Agent

**Location:** `src/agents/mediaBuyer.js`  
**Orchestrator calls:** `runMediaBuyerAgent(campaignId)`

#### What It Does (x402-style flow):
1. **Reads** campaign brief and budget from MongoDB
2. **Discovers** available media services (mock marketplace)
3. **AI selects** best service based on campaign goal
4. **Gets quote** from marketplace
5. **Negotiates price** (if needed)
6. **Processes payment** (with retry on failure)
7. **Logs everything** to MongoDB audit trail

#### Code Flow:
```javascript
// 1. Read from MongoDB
const campaign = await getCampaign(db, campaignId);
const { campaignBrief, brandInput } = campaign;

// 2. Discover services (mock marketplace)
const services = discoverMediaServices();
// Returns: [{ id, name, basePricePer1000, minSpend, ... }]

// 3. AI selects best service
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [/* prompt with services + campaign context */],
  temperature: 0.3  // Lower for consistency
});
const decision = JSON.parse(response);
// Contains: selectedServiceId, targetingRequirements, rationale

// 4. Get quote from marketplace
const quote = getQuote(decision.selectedServiceId, budget, decision.targetingRequirements);

// 5. Negotiate price (if needed)
const negotiation = negotiatePrice(serviceId, quote, counterOffer);

// 6. Process payment (with retry logic)
const payment = await processPayment(serviceId, finalPrice);
// Retries on failure

// 7. Log all events to MongoDB
await logTransactionEvent(db, campaignId, { type: 'discover', data: ... });
await logTransactionEvent(db, campaignId, { type: 'quote_received', data: ... });
await logTransactionEvent(db, campaignId, { type: 'negotiation', data: ... });
await logTransactionEvent(db, campaignId, { type: 'payment', data: ... });

// 8. Create summary
await createTransactionSummary(db, campaignId, finalSummary);
```

#### MongoDB State After Step 4:

**campaigns collection** (unchanged):
```json
{ /* same as Step 1 */ }
```

**creatives collection** (unchanged):
```json
{ /* same as Step 2 */ }
```

**copies collection** (unchanged):
```json
{ /* same as Step 3 */ }
```

**transactions collection** (new documents):
```json
[
  {
    "campaignId": "campaign_1234567890_abc123",
    "type": "discover",
    "timestamp": "2026-01-15T10:00:05Z",
    "data": { "services": [...] }
  },
  {
    "type": "quote_received",
    "timestamp": "2026-01-15T10:00:10Z",
    "data": { "quote": {...}, "decision": {...} }
  },
  {
    "type": "negotiation",
    "timestamp": "2026-01-15T10:00:15Z",
    "data": { "counterOffer": 2812, "accepted": true }
  },
  {
    "type": "payment",
    "timestamp": "2026-01-15T10:00:20Z",
    "data": { "status": "success", "finalPrice": 2812 }
  }
]
```

**transaction_summaries collection** (new document):
```json
{
  "campaignId": "campaign_1234567890_abc123",
  "selectedService": "Premium Instagram Ads",
  "finalPrice": 2812,
  "estimatedImpressions": 150000,
  "status": "purchased",
  "summary": "Successfully purchased ad space..."
}
```

**Key Design Decision:**  
The Media Buyer implements an **x402-style flow** (discover → quote → negotiate → purchase → audit), with all decisions logged to MongoDB for transparency.

---

## 🎯 Key Design Principles

### 1. **No Direct Agent Communication**

Agents never call each other directly. They only communicate through MongoDB:

```javascript
// ❌ NOT like this:
const brief = strategist.run();
const creative = creativeAgent.run(brief);  // Direct passing

// ✅ Instead like this:
await strategist.run(campaignId);  // Writes to MongoDB
const campaign = await getCampaign(db, campaignId);  // Reads from MongoDB
await creativeAgent.run(campaignId);  // Reads from MongoDB
```

**Why?**  
This simulates:
- Token limits (agents can't pass large amounts of data)
- Realistic agent architectures (agents are separate services)
- System-of-record pattern (MongoDB is the source of truth)

### 2. **Sequential Execution**

Agents run one after another, not in parallel:

```javascript
// Orchestrator runs them sequentially
results.steps.strategist = await runStrategistAgent(campaignId);  // Wait
results.steps.creative = await runCreativeAgent(campaignId);      // Then wait
results.steps.copywriter = await runCopywriterAgent(campaignId);  // Then wait
results.steps.mediaBuyer = await runMediaBuyerAgent(campaignId);  // Finally
```

**Why?**  
- Each agent depends on the previous agent's output
- Creative needs the brief, Copywriter needs the selected creative, etc.
- Sequential execution ensures data dependencies are met

### 3. **Summarized Context**

Each agent only reads what it needs from MongoDB:

```javascript
// Strategist reads: brandInput only
const { brandInput } = campaign;

// Creative reads: campaignBrief + brandInput
const { campaignBrief, brandInput } = campaign;

// Copywriter reads: campaignBrief + selectedCreative
const campaign = await getCampaign(db, campaignId);
const creative = await getCreative(db, campaignId);
// Only gets selectedConcept, not all 3 concepts
```

**Why?**  
- Reduces token usage (don't send unnecessary data to OpenAI)
- Simulates realistic constraints (agents have limited context windows)
- Each agent gets only the context it needs to do its job

### 4. **Complete Audit Trail**

Every decision is logged to MongoDB:

```javascript
// Media Buyer logs everything
await logTransactionEvent(db, campaignId, { type: 'discover', data: ... });
await logTransactionEvent(db, campaignId, { type: 'quote_received', data: ... });
await logTransactionEvent(db, campaignId, { type: 'negotiation', data: ... });
await logTransactionEvent(db, campaignId, { type: 'payment', data: ... });
```

**Why?**  
- Transparency (see how decisions were made)
- Debugging (trace back through the process)
- Compliance (audit trail for business decisions)

---

## 📝 Orchestrator Code Structure

**Location:** `src/orchestrator.js`

```javascript
export async function runCampaignOrchestration(campaignId) {
  // Track results and timing
  const results = {
    campaignId,
    startTime: new Date(),
    steps: {}
  };

  try {
    // STEP 1: Strategist (creates brief)
    results.steps.strategist = await runStrategistAgent(campaignId);

    // STEP 2: Creative (generates concepts, selects best)
    results.steps.creative = await runCreativeAgent(campaignId);

    // STEP 3: Copywriter (writes captions and CTAs)
    results.steps.copywriter = await runCopywriterAgent(campaignId);

    // STEP 4: Media Buyer (discovers, negotiates, purchases)
    results.steps.mediaBuyer = await runMediaBuyerAgent(campaignId);

    // Calculate duration
    results.endTime = new Date();
    results.duration = results.endTime - results.startTime;
    results.success = true;

    return results;
  } catch (error) {
    // Error handling
    results.error = error.message;
    results.success = false;
    throw error;
  }
}
```

**Key Points:**
- Orchestrator is simple - it just calls agents sequentially
- Each agent is independent (doesn't know about other agents)
- Results are tracked for timing and debugging
- Errors are caught and propagated

---

## 🔄 Complete Data Flow

```
User Request
    ↓
[Express API]
    ↓
[Create Campaign in MongoDB]
    ↓
[Orchestrator.start()]
    ↓
┌─────────────────────────────────────┐
│ Step 1: Strategist Agent            │
│  Read:  campaigns.{campaignId}      │
│  Write: campaigns.{campaignId}      │
│         (updates campaignBrief)     │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Step 2: Creative Agent              │
│  Read:  campaigns.{campaignId}      │
│  Write: creatives.{campaignId}      │
│         (new document)              │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Step 3: Copywriter Agent            │
│  Read:  campaigns.{campaignId}      │
│         creatives.{campaignId}      │
│  Write: copies.{campaignId}         │
│         (new document)              │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Step 4: Media Buyer Agent           │
│  Read:  campaigns.{campaignId}      │
│  Write: transactions.*              │
│         (multiple documents)        │
│         transaction_summaries.*     │
│         (summary document)          │
└─────────────────────────────────────┘
    ↓
[Orchestrator.complete()]
    ↓
[Express API reads all collections]
    ↓
[Returns complete campaign response]
```

---

## 🗄️ MongoDB Collections Structure

### `campaigns` Collection
- **Document per campaign**
- Contains: `brandInput` (from user) + `campaignBrief` (from Strategist)
- Updated by: Strategist Agent

### `creatives` Collection
- **Document per campaign**
- Contains: `concepts[]`, `selectedConcept`, `selectionRationale`
- Created by: Creative Agent

### `copies` Collection
- **Document per campaign**
- Contains: `captions[]`, `ctas[]`, `variants[]`
- Created by: Copywriter Agent

### `transactions` Collection
- **Multiple documents per campaign**
- Each document: `type`, `timestamp`, `data`
- Types: `discover`, `quote_received`, `negotiation`, `payment`
- Created by: Media Buyer Agent

### `transaction_summaries` Collection
- **Document per campaign**
- Contains: Final transaction summary (service, price, impressions, status)
- Created by: Media Buyer Agent

---

## ⚡ Performance Considerations

### Timing
- **Typical duration:** 15-30 seconds
- **Breakdown:**
  - Strategist: ~3-5 seconds
  - Creative: ~4-6 seconds
  - Copywriter: ~3-5 seconds
  - Media Buyer: ~5-10 seconds (includes marketplace calls)

### Parallelization Potential
- Steps 1-3 must be sequential (dependencies)
- Media Buyer could theoretically run in parallel, but sequential is simpler
- Future optimization: Run Media Buyer in parallel while waiting for other steps

### Error Handling
- If any step fails, orchestration stops
- Error is logged in results
- Campaign status remains incomplete
- Can be retried (agents check if work already exists)

---

## 🎓 Why This Architecture?

### 1. **Simulates Real Multi-Agent Systems**
- Agents are independent services
- Communication through database (system-of-record)
- No direct dependencies between agents

### 2. **Handles Token Limits**
- Agents only read what they need
- Context is summarized, not full raw data
- Simulates realistic LLM context window constraints

### 3. **Auditability**
- Everything is in MongoDB
- Complete audit trail of decisions
- Can replay or debug any campaign

### 4. **Scalability**
- Agents can be split into separate services
- MongoDB can be replicated/sharded
- Each agent can be scaled independently

### 5. **Testability**
- Each agent can be tested independently
- Mock MongoDB for unit tests
- Test orchestration with real or mocked agents

---

## 🔍 Debugging the Orchestration

### View Campaign Progress
```javascript
// Check campaign status
const campaign = await getCampaign(db, campaignId);
console.log(campaign.status);  // "pending", "brief_ready", "completed", etc.
```

### View Individual Agent Outputs
```javascript
// Strategist output
const campaign = await getCampaign(db, campaignId);
console.log(campaign.campaignBrief);

// Creative output
const creative = await getCreative(db, campaignId);
console.log(creative.concepts, creative.selectedConcept);

// Copywriter output
const copy = await getCopy(db, campaignId);
console.log(copy.captions, copy.ctas);

// Media Buyer audit trail
const transactions = await getTransactionHistory(db, campaignId);
console.log(transactions);  // All events in order
```

### Check for Errors
```javascript
// In orchestrator, errors are caught and logged
results.error = error.message;
results.success = false;
```

---

That's how the orchestration works! The key is that agents are **independent, sequential, and communicate only through MongoDB**, simulating a realistic multi-agent architecture. 🚀
