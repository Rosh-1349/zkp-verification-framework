#!/bin/bash

echo "🚀 ZKP PROJECT COMPLETE DEMO LAUNCHER"
echo "======================================"
echo ""
echo "📂 Working directory: $(pwd)"
echo ""

echo "Step 1: Running Full System Demo..."
echo "-----------------------------------"
node full_system_demo.js

echo ""
echo "Step 2: Generating Comparison Matrices..."
echo "----------------------------------------"
node generate_matrices.js

echo ""
echo "Step 3: Generating Final Report..."
echo "----------------------------------"
node generate_report.js

echo ""
echo "✅ ALL DONE! Files created:"
echo "   - comparison_matrices.json"
echo "   - comparison_matrices.html"
echo "   - FINAL_REPORT.md"
echo ""
echo "📊 To view matrices in Ubuntu:"
echo "   firefox comparison_matrices.html"
echo "   OR"
echo "   google-chrome comparison_matrices.html"
echo ""
echo "📊 To view matrices in Windows (from WSL):"
echo "   explorer.exe comparison_matrices.html"
echo ""
