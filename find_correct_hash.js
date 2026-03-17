const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔍 FINDING CORRECT publicHash VALUE");
console.log("===================================\n");

// Run demo to generate fresh files
console.log("Running demo...");
execSync('node full_system_demo.js', { stdio: 'pipe' });

// Read the public.json (contains the computed hash)
const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
const computedHash = publicData[0];
console.log(`\n✅ Hash computed by circuit: ${computedHash}`);

// Read the input.json that demo used
const demoInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));
console.log(`\n📝 Demo input.json publicHash: ${demoInput.publicHash || 'NOT PRESENT'}`);

// Try different possibilities
console.log("\n🔬 Testing possibilities...");

// Possibility 1: The demo might not use publicHash at all
if (!demoInput.publicHash) {
    console.log("Demo input.json doesn't have publicHash - circuit computes it internally");
    
    // Try creating input WITHOUT publicHash
    const testInput = {
        functionID: demoInput.functionID,
        nonce: demoInput.nonce,
        inputs: demoInput.inputs,
        outputs: demoInput.outputs
        // No publicHash field
    };
    
    fs.writeFileSync('test_input.json', JSON.stringify(testInput, null, 2));
    
    try {
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../test_input.json test_witness.wtns', { 
            stdio: 'pipe'
        });
        console.log("✅ Test WITHOUT publicHash SUCCEEDED!");
    } catch(e) {
        console.log("❌ Test WITHOUT publicHash failed");
    }
} else {
    console.log(`Demo input.json has publicHash: ${demoInput.publicHash}`);
    
    // Try with the computed hash
    const testInput = {
        functionID: demoInput.functionID,
        nonce: demoInput.nonce,
        inputs: demoInput.inputs,
        outputs: demoInput.outputs,
        publicHash: computedHash
    };
    
    fs.writeFileSync('test_input.json', JSON.stringify(testInput, null, 2));
    
    try {
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../test_input.json test_witness.wtns', { 
            stdio: 'pipe'
        });
        console.log("✅ Test WITH computed hash SUCCEEDED!");
    } catch(e) {
        console.log("❌ Test WITH computed hash failed");
    }
}

