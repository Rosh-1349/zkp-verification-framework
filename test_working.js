const fs = require('fs');
const { execSync } = require('child_process');
const crypto = require('crypto');

console.log("\n🔷 TESTING WITH CORRECT FORMAT + publicHash");
console.log("===========================================\n");

// Function to compute a simple hash (for testing)
function computeHash(functionID, nonce, inputs, outputs) {
    const data = functionID + nonce + inputs.join('') + outputs.join('');
    return crypto.createHash('sha256').update(data).digest('hex');
}

// Test data
const testData = {
    functionID: "1",
    nonce: Date.now().toString(),
    inputs: ["5", "7"],
    outputs: ["10", "14"]
};

// Compute hash
const hash = computeHash(testData.functionID, testData.nonce, testData.inputs, testData.outputs);
console.log(`Computed hash: ${hash.substring(0, 16)}...`);

// Create input with publicHash
const inputData = {
    functionID: testData.functionID,
    nonce: testData.nonce,
    inputs: testData.inputs,
    outputs: testData.outputs,
    publicHash: hash  // This must match the computed hash!
};

console.log("\n📝 Input data:");
console.log(JSON.stringify(inputData, null, 2));

// Save to file
fs.writeFileSync('input.json', JSON.stringify(inputData, null, 2));

try {
    // Generate witness
    console.log("\n🔨 Generating witness...");
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
        stdio: 'pipe',
        encoding: 'utf8'
    });
    console.log("✅ SUCCESS! Witness generated!");
    
    // Generate proof
    console.log("\n🔐 Generating proof...");
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
        stdio: 'pipe'
    });
    console.log("✅ Proof generated!");
    
    // Verify
    console.log("\n🔍 Verifying proof...");
    const verifyOutput = execSync('snarkjs groth16 verify verification_key.json public.json proof.json', { 
        encoding: 'utf8'
    });
    console.log(`✅ Verification: ${verifyOutput.includes('OK') ? 'PASSED' : 'FAILED'}`);
    
} catch(e) {
    console.log("❌ Failed:", e.message);
}
