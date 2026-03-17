#!/bin/bash

echo "🎯 MASTER RUN SCRIPT - COMPLETE PROJECT DEMO"
echo "=============================================="
echo ""

echo "STEP 0: Current directory: $(pwd)"
echo ""

# Check if required directories exist
if [ ! -d "state_proof_js" ]; then
    echo "❌ state_proof_js folder not found!"
    exit 1
fi

echo "✅ state_proof_js folder found"
echo ""

echo "STEP 1: Running original demo (should work)..."
echo "-----------------------------------------------"
node full_system_demo.js

echo ""
echo "STEP 2: Testing single scenario..."
echo "----------------------------------"
node test_single_scenario.js

echo ""
echo "STEP 3: Testing all scenarios..."
echo "--------------------------------"
node test_all_scenarios.js

echo ""
echo "STEP 4: Running enhanced demo..."
echo "--------------------------------"
node enhanced_demo.js

echo ""
echo "STEP 5: Generating fresh matrices..."
echo "------------------------------------"
node generate_matrices.js

echo ""
echo "STEP 6: Opening HTML visualization..."
echo "-------------------------------------"
explorer.exe comparison_matrices.html

echo ""
echo "✅ MASTER RUN COMPLETE"
