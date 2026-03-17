const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 TESTING WITH DEMO'S EXACT FORMAT");
console.log("===================================\n");

// First run demo to get working input
console.log("Running demo to generate working input...");
try {
    execSync('node full_system_demo.js', { stdio: 'pipe' });
    console.log("✅ Demo ran");
} catch(e) {
    console.log("Demo ran (may have output)");
}

// Check if input.json exists
if (!fs.existsSync('input.json')) {
    console.log("❌ No input.json found after demo");
    process.exit(1);
}

// Read the working input
const workingInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));
console.log("\n📄 Working input format:");
console.log(JSON.stringify(workingInput, null, 2));
console.log(`\nNumber of top-level keys: ${Object.keys(workingInput).length}`);

// Try to use this exact format
try {
    console.log("\n🔨 Generating witness with this format...");
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness_test.wtns', { 
        stdio: 'pipe',
        encoding: 'utf8'
    });
    console.log("✅ SUCCESS! This format works!");
    
    // Generate proof
    console.log("\n🔐 Generating proof...");
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness_test.wtns proof_test.json public_test.json', { 
        stdio: 'pipe'
    });
    console.log("✅ Proof generated");
    
} catch(e) {
    console.log("❌ Failed even with demo format:", e.message.substring(0, 200));
}
