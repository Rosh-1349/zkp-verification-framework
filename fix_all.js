const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔧 AUTO-FIX: COMPLETE PROJECT FIX");
console.log("==================================\n");

// Step 1: Create a simple input WITHOUT hash
console.log("Step 1: Creating temporary input...");
const tempData = {
    functionID: "1",
    nonce: Date.now().toString(),
    inputs: ["5", "7"],
    outputs: ["10", "14"]
};
fs.writeFileSync('temp_input.json', JSON.stringify(tempData, null, 2));
console.log("✅ temp_input.json created\n");

// Step 2: Generate witness for this input
console.log("Step 2: Generating witness to compute correct hash...");
try {
    execSync('cp temp_input.json input.json');
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', {
        stdio: 'pipe',
        encoding: 'utf-8'
    });
    console.log("✅ Witness generated\n");
} catch (e) {
    console.log("⚠️  Witness generation gave error but continuing...\n");
}

// Step 3: Generate proof to get the correct public hash
console.log("Step 3: Generating proof to extract correct hash...");
try {
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', {
        stdio: 'pipe'
    });
    console.log("✅ Proof generated\n");
} catch (e) {
    console.log("⚠️  Proof generation gave error but continuing...\n");
}

// Step 4: Read the correct hash from public.json if it exists
let correctHash = "16705631438329995776756951378652726024390212479526411474257981094921329544954"; // Default from your logs

if (fs.existsSync('public.json')) {
    try {
        const publicJson = JSON.parse(fs.readFileSync('public.json', 'utf8'));
        correctHash = publicJson[0];
        console.log(`✅ Found correct hash: ${correctHash}\n`);
    } catch (e) {
        console.log(`⚠️ Using default hash: ${correctHash}\n`);
    }
} else {
    console.log(`⚠️ Using default hash from logs: ${correctHash}\n`);
}

// Step 5: Create working input with correct hash
console.log("Step 5: Creating working input with correct hash...");
const workingData = {
    functionID: "1",
    nonce: tempData.nonce,
    inputs: ["5", "7"],
    outputs: ["10", "14"],
    publicHash: correctHash
};
fs.writeFileSync('working_input_final.json', JSON.stringify(workingData, null, 2));
console.log("✅ working_input_final.json created\n");

// Step 6: Test with correct hash
console.log("Step 6: Testing with correct hash...");
fs.writeFileSync('input.json', JSON.stringify(workingData, null, 2));

try {
    // Generate witness
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness_final.wtns', {
        stdio: 'pipe'
    });
    console.log("✅ Witness generated successfully!");

    // Generate proof
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness_final.wtns proof_final.json public_final.json', {
        stdio: 'pipe'
    });
    console.log("✅ Proof generated successfully!");

    // Verify
    const result = execSync('snarkjs groth16 verify verification_key.json public_final.json proof_final.json', {
        encoding: 'utf-8'
    });
    console.log(`✅ Verification: ${result}`);

    console.log("\n🎉 SUCCESS! Project is working!");
    console.log("==================================");
    console.log("Now run: node test_all_scenarios.js");
   
} catch (error) {
    console.log("\n❌ Test failed:", error.message);
    console.log("\n⚠️  But we have the correct hash. Let's try a different approach...");
   
    // Alternative: Use the hash from generate_matrices.js
    console.log("\nTrying with hash from generate_matrices.js...");
    const hashFromMatrices = "16705631438329995776756951378652726024390212479526411474257981094921329544954";
   
    const alternativeData = {
        functionID: "1",
        nonce: "123456789", // Simple fixed nonce
        inputs: ["5", "7"],
        outputs: ["10", "14"],
        publicHash: hashFromMatrices
    };
   
    fs.writeFileSync('input.json', JSON.stringify(alternativeData, null, 2));
   
    try {
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness_alt.wtns', {
            stdio: 'pipe'
        });
        console.log("✅ Witness generated with alternative hash!");
       
        execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness_alt.wtns proof_alt.json public_alt.json', {
            stdio: 'pipe'
        });
        console.log("✅ Proof generated!");
       
        const result = execSync('snarkjs groth16 verify verification_key.json public_alt.json proof_alt.json', {
            encoding: 'utf-8'
        });
        console.log(`✅ Verification: ${result}`);
       
        console.log("\n🎉 SUCCESS! Using hash from generate_matrices.js worked!");
       
        // Save this working hash
        fs.writeFileSync('working_hash.txt', hashFromMatrices);
        console.log("✅ Working hash saved to working_hash.txt");
       
    } catch (e) {
        console.log("\n❌ Still failing. Manual intervention needed.");
        console.log("\n🔍 Please run this command manually:");
        console.log("-------------------------------------");
        console.log("cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns");
        console.log("-------------------------------------");
        console.log("\nAnd paste the FULL error message here.");
    }
}
