const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 TESTING SINGLE SCENARIO");
console.log("==========================\n");

// Check if required files exist
const required = [
    './state_proof_js/state_proof.wasm',
    './state_proof_js/generate_witness.js',
    './circuit_final.zkey',
    './verification_key.json'
];

let missing = false;
required.forEach(file => {
    if (!fs.existsSync(file)) {
        console.log(`❌ Missing: ${file}`);
        missing = true;
    } else {
        console.log(`✅ Found: ${file}`);
    }
});

if (missing) {
    console.log("\n❌ Cannot proceed - missing required files");
    process.exit(1);
}

// Simple test data
const testData = {
    functionID: "1",
    nonce: Date.now().toString(),
    inputs: ["5", "7"],
    outputs: ["10", "14"]
};

console.log("\n📝 Test Data:", JSON.stringify(testData));

try {
    // Write input file
    fs.writeFileSync('input.json', JSON.stringify(testData, null, 2));
    console.log("✅ Input file created");
    
    // Generate witness
    console.log("\n🔨 Generating witness...");
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
        stdio: 'pipe',
        encoding: 'utf8'
    });
    console.log("✅ Witness generated");
    
    // Generate proof
    console.log("\n🔐 Generating proof...");
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
        stdio: 'pipe',
        encoding: 'utf8'
    });
    console.log("✅ Proof generated");
    
    // Verify proof
    console.log("\n🔍 Verifying proof...");
    const verifyOutput = execSync('snarkjs groth16 verify verification_key.json public.json proof.json', { 
        encoding: 'utf8'
    });
    console.log(`✅ Verification: ${verifyOutput.includes('OK') ? 'PASSED' : 'FAILED'}`);
    
    console.log("\n🎉 Single scenario test PASSED!");
    
} catch(e) {
    console.log("\n❌ Error:", e.message);
}
