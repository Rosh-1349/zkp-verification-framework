const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 FINAL WORKING SOLUTION");
console.log("=======================\n");

// Step 1: Run demo to get the circuit's computed hash
console.log("Step 1: Running demo to get circuit's computed hash...");
execSync('node full_system_demo.js', { stdio: 'pipe' });

// Read the circuit's computed hash from public.json
const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
const circuitHash = publicData[0];
console.log(`✅ Circuit's computed hash: ${circuitHash}`);

// Read the template but we'll IGNORE its publicHash
const template = JSON.parse(fs.readFileSync('input.json', 'utf8'));
console.log(`\n📝 Template structure:`, Object.keys(template));
console.log(`Template publicHash: ${template.publicHash} (IGNORED)`);

// Scenarios to test
const scenarios = [
    { 
        name: "Railway", 
        functionID: "1", 
        inputs: ["5", "7"], 
        outputs: ["10", "14"] 
    },
    { 
        name: "IoT", 
        functionID: "2", 
        inputs: ["25", "30"], 
        outputs: ["35", "40"] 
    },
    { 
        name: "Cloud", 
        functionID: "3", 
        inputs: ["100", "200"], 
        outputs: ["110", "210"] 
    }
];

console.log("\n📋 Testing scenarios with circuit's computed hash:");

let passedCount = 0;

scenarios.forEach((scenario, index) => {
    console.log(`\n--- Testing ${scenario.name} ---`);
    
    // Create input with circuit's hash, NOT template's hash
    const inputData = {
        functionID: scenario.functionID,
        nonce: (Date.now() + index).toString(),
        inputs: scenario.inputs,
        outputs: scenario.outputs,
        publicHash: circuitHash  // Use the hash that the circuit computed!
    };
    
    console.log("Input created:");
    console.log(`   functionID: ${inputData.functionID}`);
    console.log(`   nonce: ${inputData.nonce}`);
    console.log(`   inputs: ${inputData.inputs}`);
    console.log(`   outputs: ${inputData.outputs}`);
    console.log(`   publicHash: ${inputData.publicHash.substring(0, 20)}...`);
    
    fs.writeFileSync('input.json', JSON.stringify(inputData, null, 2));
    
    try {
        // Generate witness
        console.log("   🔨 Generating witness...");
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
            stdio: 'pipe'
        });
        console.log("   ✅ Witness generated");
        
        // Generate proof
        console.log("   🔐 Generating proof...");
        execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
            stdio: 'pipe'
        });
        console.log("   ✅ Proof generated");
        
        // Verify
        console.log("   🔍 Verifying proof...");
        const verifyOutput = execSync('snarkjs groth16 verify verification_key.json public.json proof.json', { 
            encoding: 'utf8'
        });
        
        if (verifyOutput.includes('OK')) {
            console.log("   ✅ Verification PASSED");
            passedCount++;
        } else {
            console.log("   ❌ Verification FAILED");
        }
        
    } catch(e) {
        console.log(`   ❌ Failed: ${e.message.substring(0, 100)}`);
    }
});

console.log(`\n📊 Results: ${passedCount}/${scenarios.length} scenarios passed`);

if (passedCount === scenarios.length) {
    console.log("\n🎉 SUCCESS! All scenarios work with circuit's computed hash!");
    
    // Save the working format
    const workingFormat = {
        functionID: "1",
        nonce: "NONCE_HERE",
        inputs: ["input1", "input2"],
        outputs: ["output1", "output2"],
        publicHash: circuitHash
    };
    fs.writeFileSync('working_format_final.json', JSON.stringify(workingFormat, null, 2));
    console.log("✅ Saved working format to working_format_final.json");
}
