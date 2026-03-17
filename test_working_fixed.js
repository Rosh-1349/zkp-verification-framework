const fs = require('fs');
const { execSync } = require('child_process');
const crypto = require('crypto');

console.log("\n🔷 TESTING WITH NUMERIC HASH");
console.log("============================\n");

// Function to convert hex to decimal within field size
function hexToFieldElement(hexString) {
    // Remove 0x prefix if present
    hexString = hexString.replace('0x', '');
    
    // Take first 16 chars to avoid overflow (64-bit number)
    // Circom works with numbers up to ~254 bits, but JavaScript BigInt handles it
    const shortHex = hexString.substring(0, 16);
    
    // Convert to BigInt
    const bigIntValue = BigInt('0x' + shortHex);
    
    // Modulo with a large prime (BN128 curve order)
    const prime = BigInt('21888242871839275222246405745257275088548364400416034343698204186575808495617');
    
    return (bigIntValue % prime).toString();
}

// Test data
const testData = {
    functionID: "1",
    nonce: Date.now().toString(),
    inputs: ["5", "7"],
    outputs: ["10", "14"]
};

// Compute SHA256 hash
const dataString = testData.functionID + testData.nonce + 
                   testData.inputs.join('') + testData.outputs.join('');
const hashHex = crypto.createHash('sha256').update(dataString).digest('hex');

// Convert to field element
const hashField = hexToFieldElement(hashHex);

console.log(`SHA256 hash (hex): ${hashHex.substring(0, 20)}...`);
console.log(`Field element: ${hashField.substring(0, 20)}...`);

// Create input with numeric publicHash
const inputData = {
    functionID: testData.functionID,
    nonce: testData.nonce,
    inputs: testData.inputs,
    outputs: testData.outputs,
    publicHash: hashField  // Now it's a number string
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
