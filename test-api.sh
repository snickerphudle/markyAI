#!/bin/bash

# Marky AI API Test Script
# Tests all endpoints and validates responses

BASE_URL="${BASE_URL:-http://localhost:3000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🧪 Testing Marky AI API at $BASE_URL"
echo "=========================================="
echo ""

# Test 1: Health Check
echo "Test 1: Health Check"
echo "--------------------"
HEALTH_RESPONSE=$(curl -s "$BASE_URL/api/health")
if echo "$HEALTH_RESPONSE" | grep -q "healthy"; then
    echo -e "${GREEN}✓ Health check passed${NC}"
    echo "$HEALTH_RESPONSE" | jq '.'
else
    echo -e "${RED}✗ Health check failed${NC}"
    echo "$HEALTH_RESPONSE"
    exit 1
fi
echo ""

# Test 2: Root Endpoint
echo "Test 2: Root Endpoint"
echo "---------------------"
ROOT_RESPONSE=$(curl -s "$BASE_URL/")
if echo "$ROOT_RESPONSE" | grep -q "endpoints"; then
    echo -e "${GREEN}✓ Root endpoint works${NC}"
    echo "$ROOT_RESPONSE" | jq '.endpoints'
else
    echo -e "${RED}✗ Root endpoint failed${NC}"
    echo "$ROOT_RESPONSE"
fi
echo ""

# Test 3: Create Campaign (Full Orchestration)
echo "Test 3: Create Campaign (Full Orchestration)"
echo "---------------------------------------------"
echo "This will take 15-30 seconds as all 4 agents run..."
echo ""

CAMPAIGN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/campaign/create" \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Test product: Premium organic handmade soap with lavender and shea butter. Perfect for sensitive skin, cruelty-free, and sustainably sourced.",
    "brandWebsite": "https://test-example.com",
    "budget": 2000,
    "goal": "awareness"
  }')

if echo "$CAMPAIGN_RESPONSE" | grep -q "success.*true"; then
    echo -e "${GREEN}✓ Campaign created successfully${NC}"
    CAMPAIGN_ID=$(echo "$CAMPAIGN_RESPONSE" | jq -r '.campaignId')
    echo "Campaign ID: $CAMPAIGN_ID"
    echo ""
    echo "Campaign Summary:"
    echo "$CAMPAIGN_RESPONSE" | jq '{
        campaignId: .campaignId,
        status: .campaign.status,
        hasBrief: (.campaign.brief != null),
        hasCreative: (.creative != null),
        hasCopy: (.copy != null),
        hasMediaBuying: (.mediaBuying != null),
        orchestrationDuration: .orchestration.duration,
        stepsCompleted: .orchestration.stepsCompleted
    }'
    
    echo ""
    echo "Full response saved to campaign-response.json"
    echo "$CAMPAIGN_RESPONSE" | jq '.' > campaign-response.json
    
    # Test 4: Retrieve Campaign
    echo ""
    echo "Test 4: Retrieve Campaign"
    echo "-------------------------"
    RETRIEVE_RESPONSE=$(curl -s "$BASE_URL/api/campaign/$CAMPAIGN_ID")
    if echo "$RETRIEVE_RESPONSE" | grep -q "campaign"; then
        echo -e "${GREEN}✓ Campaign retrieval successful${NC}"
        echo "Retrieved campaign ID: $(echo "$RETRIEVE_RESPONSE" | jq -r '.campaign.status // "unknown"')"
    else
        echo -e "${RED}✗ Campaign retrieval failed${NC}"
        echo "$RETRIEVE_RESPONSE"
    fi
else
    echo -e "${RED}✗ Campaign creation failed${NC}"
    echo "$CAMPAIGN_RESPONSE" | jq '.'
    exit 1
fi
echo ""

# Test 5: Validation - Missing Required Fields
echo "Test 5: Validation - Missing Required Fields"
echo "---------------------------------------------"
VALIDATION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/campaign/create" \
  -H "Content-Type: application/json" \
  -d '{
    "productDescription": "Test product"
  }')

if echo "$VALIDATION_RESPONSE" | grep -q "error"; then
    echo -e "${GREEN}✓ Validation working correctly${NC}"
    echo "$VALIDATION_RESPONSE" | jq '.error'
else
    echo -e "${YELLOW}⚠ Unexpected response${NC}"
    echo "$VALIDATION_RESPONSE"
fi
echo ""

# Test 6: Invalid Campaign ID
echo "Test 6: Invalid Campaign ID"
echo "---------------------------"
INVALID_RESPONSE=$(curl -s "$BASE_URL/api/campaign/invalid_id_12345")
if echo "$INVALID_RESPONSE" | grep -q "not found\|error"; then
    echo -e "${GREEN}✓ Error handling working correctly${NC}"
    echo "$INVALID_RESPONSE" | jq '.error // .'
else
    echo -e "${YELLOW}⚠ Unexpected response${NC}"
    echo "$INVALID_RESPONSE"
fi
echo ""

echo "=========================================="
echo -e "${GREEN}✅ All tests completed!${NC}"
echo ""
echo "📝 Next steps:"
echo "  1. Check campaign-response.json for full campaign details"
echo "  2. Try creating campaigns with different goals: awareness, CTR, conversions"
echo "  3. View the audit trail to see how media buyer made decisions"
echo ""
