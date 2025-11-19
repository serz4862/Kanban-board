#!/bin/bash

# Kanban Board API Test Script
# This script tests all CRUD operations

echo "🧪 Testing Kanban Board API..."
echo ""

API_URL="http://localhost:3000/api/tasks"

# Test 1: GET all tasks
echo "1️⃣  Testing GET /api/tasks"
response=$(curl -s -X GET $API_URL)
if echo "$response" | grep -q '"success":true'; then
  echo "✅ GET all tasks - PASSED"
else
  echo "❌ GET all tasks - FAILED"
  echo "$response"
fi
echo ""

# Test 2: CREATE a task
echo "2️⃣  Testing POST /api/tasks"
create_response=$(curl -s -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Task","description":"Testing API","status":"todo"}')

if echo "$create_response" | grep -q '"success":true'; then
  echo "✅ CREATE task - PASSED"
  task_id=$(echo "$create_response" | grep -o '"_id":"[^"]*"' | cut -d'"' -f4)
  echo "   Created task ID: $task_id"
else
  echo "❌ CREATE task - FAILED"
  echo "$create_response"
  exit 1
fi
echo ""

# Test 3: UPDATE a task
echo "3️⃣  Testing PUT /api/tasks/$task_id"
update_response=$(curl -s -X PUT "$API_URL/$task_id" \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Task","description":"Updated description","status":"inprogress"}')

if echo "$update_response" | grep -q '"success":true'; then
  echo "✅ UPDATE task - PASSED"
else
  echo "❌ UPDATE task - FAILED"
  echo "$update_response"
fi
echo ""

# Test 4: GET single task
echo "4️⃣  Testing GET /api/tasks/$task_id"
get_response=$(curl -s -X GET "$API_URL/$task_id")
if echo "$get_response" | grep -q '"success":true'; then
  echo "✅ GET single task - PASSED"
else
  echo "❌ GET single task - FAILED"
  echo "$get_response"
fi
echo ""

# Test 5: DELETE a task
echo "5️⃣  Testing DELETE /api/tasks/$task_id"
delete_response=$(curl -s -X DELETE "$API_URL/$task_id")
if echo "$delete_response" | grep -q '"success":true'; then
  echo "✅ DELETE task - PASSED"
else
  echo "❌ DELETE task - FAILED"
  echo "$delete_response"
fi
echo ""

echo "🎉 All API tests completed!"
echo ""
echo "💡 Open http://localhost:3000 in your browser to test the UI"

