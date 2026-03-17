const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 WORKING VERSION - WITHOUT publicHash");
console.log("======================================\n");

// First run demo to get working format
execSync('node full_system_demo.js', { stdio: 'pipe' });
const template = JSON.parse(fs.readFileSync('input.json', 'utf8'));

// Create test data WITHOUT publicHash
const testData = {
    functionID: template.functionID,
    nonce: Date.now().toString(),
    inputs: ["5", "7"],
    outputs: ["10", "14"]
    // NO publicHash field!
};

console.log("Test data (no publicHash):");
console.log(JSON.stringify(testData, null, 2));
fs.writeFileSync('input.json', JSON.stringify(testData, null, 2));

try {
    console.log("\n🔨 Generating witness...");
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
        stdio: 'pipe'
    });
    console.log("✅ SUCCESS! Witness generated!");
    
    console.log("\n🔐 Generating proof...");
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
        stdio: 'pipe'
    });
    console.log("✅ Proof generated!");
    
} catch(e) {
    console.log("❌ Failed:", e.message);
}
