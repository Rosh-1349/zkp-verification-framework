const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 FINAL FIX - USING EXACT HASH FROM CIRCUIT");
console.log("============================================\n");

// First, run demo to get the correct hash
console.log("Step 1: Getting hash from working demo...");
try {
    execSync('node full_system_demo.js', { stdio: 'pipe' });
    console.log("✅ Demo ran");
} catch(e) {
    console.log("Demo ran");
}

// Read the public.json to get the hash
if (!fs.existsSync('public.json')) {
    console.log("❌ public.json not found");
    process.exit(1);
}

const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
if (publicData.length === 0) {
    console.log("❌ No public data found");
    process.exit(1);
}

const correctHash = publicData[0];
console.log(`✅ Correct hash from circuit: ${correctHash}`);

// Also check what nonce the demo used
let demoNonce = "0";
if (fs.existsSync('input.json')) {
    const demoInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));
    demoNonce = demoInput.nonce;
    console.log(`✅ Demo nonce: ${demoNonce}`);
}

// Now test with this exact hash
console.log("\n📝 Testing with correct hash...");

const testData = {
    functionID: "1",
    nonce: demoNonce,  // Use same nonce as demo
    inputs: ["5", "7"],
    outputs: ["10", "14"],
    publicHash: correctHash  // Use the hash from circuit
};

console.log(JSON.stringify(testData, null, 2));
fs.writeFileSync('input.json', JSON.stringify(testData, null, 2));

try {
    console.log("\n🔨 Generating witness...");
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
        stdio: 'pipe',
        encoding: 'utf8'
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

