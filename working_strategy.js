const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 WORKING STRATEGY - USE DEMO AS TEMPLATE");
console.log("=========================================\n");

// Step 1: Run demo to get a working proof
console.log("Step 1: Generating working proof from demo...");
execSync('node full_system_demo.js', { stdio: 'pipe' });

// Step 2: Save the working files
const workingInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));
const workingPublic = JSON.parse(fs.readFileSync('public.json', 'utf8'));
const workingHash = workingPublic[0];

console.log(`✅ Working hash: ${workingHash.substring(0, 30)}...`);
console.log(`✅ Working nonce: ${workingInput.nonce}`);

// Step 3: For each scenario, we need to find the correct hash
// The hash depends on ALL values: functionID, nonce, inputs, outputs

const scenarios = [
    { name: "Railway", functionID: "1", inputs: [5,7], outputs: [10,14] },
    { name: "IoT", functionID: "2", inputs: [25,30], outputs: [35,40] },
    { name: "Cloud", functionID: "3", inputs: [100,200], outputs: [110,210] }
];

console.log("\n📋 Testing scenarios:");

scenarios.forEach((scenario, index) => {
    console.log(`\n--- ${scenario.name} ---`);
    
    // Try with different nonces to see if we can get a match
    for (let attempt = 0; attempt < 3; attempt++) {
        const nonce = (Date.now() + index * 1000 + attempt).toString();
        
        const testInput = {
            functionID: scenario.functionID,
            nonce: nonce,
            inputs: scenario.inputs.map(String),
            outputs: scenario.outputs.map(String),
            publicHash: "0" // We don't know the hash yet
        };
        
        fs.writeFileSync('input.json', JSON.stringify(testInput, null, 2));
        
        try {
            // Try to generate witness - this will fail, but we need the error
            execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
                stdio: 'pipe'
            });
            console.log(`   ✅ Success with nonce: ${nonce}`);
            break;
        } catch(e) {
            // Expected to fail at line 30
            if (attempt === 2) {
                console.log(`   ❌ All attempts failed for ${scenario.name}`);
            }
        }
    }
});
