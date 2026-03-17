const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 COMPUTING HASH FOR EACH SCENARIO");
console.log("===================================\n");

// Function to get hash from circuit for specific inputs
function getHashForInputs(functionID, inputs, outputs) {
    // Create a temporary input file
    const tempInput = {
        functionID: functionID,
        nonce: Date.now().toString(),
        inputs: inputs.map(String),
        outputs: outputs.map(String),
        publicHash: "0" // Temporary value
    };
    
    fs.writeFileSync('temp_input.json', JSON.stringify(tempInput, null, 2));
    
    try {
        // Try to generate witness (this will fail at line 30, but we'll catch the error)
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../temp_input.json temp_witness.wtns', { 
            stdio: 'pipe'
        });
    } catch(e) {
        // The error doesn't give us the hash, so we need another approach
    }
    
    // Instead, let's run the full demo with these inputs and capture the hash
    // Create a temporary demo file for this specific scenario
    const demoContent = `
const fs = require('fs');
const { execSync } = require('child_process');

const inputData = {
    functionID: "${functionID}",
    nonce: Date.now().toString(),
    inputs: ${JSON.stringify(inputs.map(String))},
    outputs: ${JSON.stringify(outputs.map(String))}
};

fs.writeFileSync('input.json', JSON.stringify(inputData, null, 2));

try {
    execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { stdio: 'pipe' });
    execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { stdio: 'pipe' });
    const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
    console.log(publicData[0]);
} catch(e) {
    console.error("Error");
}
`;
    
    fs.writeFileSync('temp_demo.js', demoContent);
    
    try {
        const hash = execSync('node temp_demo.js', { encoding: 'utf8' }).trim();
        return hash;
    } catch(e) {
        return null;
    }
}

// Scenarios to test
const scenarios = [
    { name: "Railway", functionID: "1", inputs: [5,7], outputs: [10,14] },
    { name: "IoT", functionID: "2", inputs: [25,30], outputs: [35,40] },
    { name: "Cloud", functionID: "3", inputs: [100,200], outputs: [110,210] }
];

console.log("Computing hashes for each scenario...\n");

scenarios.forEach(scenario => {
    console.log(`📋 ${scenario.name}:`);
    console.log(`   Inputs: ${scenario.inputs} -> Outputs: ${scenario.outputs}`);
    
    // Get the hash for this specific scenario
    const hash = getHashForInputs(scenario.functionID, scenario.inputs, scenario.outputs);
    
    if (hash) {
        console.log(`   ✅ Hash: ${hash.substring(0, 30)}...`);
        
        // Now test with this hash
        const testInput = {
            functionID: scenario.functionID,
            nonce: Date.now().toString(),
            inputs: scenario.inputs.map(String),
            outputs: scenario.outputs.map(String),
            publicHash: hash
        };
        
        fs.writeFileSync('input.json', JSON.stringify(testInput, null, 2));
        
        try {
            execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
                stdio: 'pipe'
            });
            console.log(`   ✅ Witness generated with correct hash!`);
        } catch(e) {
            console.log(`   ❌ Failed even with correct hash`);
        }
    } else {
        console.log(`   ❌ Could not compute hash`);
    }
    console.log();
});

// Clean up temp files
if (fs.existsSync('temp_demo.js')) fs.unlinkSync('temp_demo.js');
if (fs.existsSync('temp_input.json')) fs.unlinkSync('temp_input.json');
