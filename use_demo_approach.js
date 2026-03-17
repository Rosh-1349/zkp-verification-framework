const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 USING DEMO'S APPROACH DIRECTLY");
console.log("=================================\n");

// Step 1: Let's see what full_system_demo.js actually does
console.log("Examining full_system_demo.js...");
const demoContent = fs.readFileSync('full_system_demo.js', 'utf8');

// Look for the part that creates proof
if (demoContent.includes('snarkjs')) {
    console.log("✅ Demo uses snarkjs");
}

// Step 2: Instead of recreating, let's just run the demo and capture its files
console.log("\n📦 Running demo to generate working files...");
execSync('node full_system_demo.js', { stdio: 'pipe' });
console.log("✅ Demo ran");

// Step 3: Save the working files as templates
if (fs.existsSync('input.json')) {
    fs.copyFileSync('input.json', 'template_input.json');
    console.log("✅ Saved template_input.json");
}
if (fs.existsSync('public.json')) {
    fs.copyFileSync('public.json', 'template_public.json');
    console.log("✅ Saved template_public.json");
}
if (fs.existsSync('proof.json')) {
    fs.copyFileSync('proof.json', 'template_proof.json');
    console.log("✅ Saved template_proof.json");
}

// Step 4: Now let's try to modify the template for different scenarios
console.log("\n📝 Creating modified versions for different scenarios...");

const template = JSON.parse(fs.readFileSync('template_input.json', 'utf8'));
console.log("Template structure:", Object.keys(template));

const scenarios = [
    { name: "Railway", functionID: "1", inputs: [5,7], outputs: [10,14] },
    { name: "IoT", functionID: "2", inputs: [25,30], outputs: [35,40] },
    { name: "Cloud", functionID: "3", inputs: [100,200], outputs: [110,210] }
];

scenarios.forEach((scenario, index) => {
    console.log(`\n📋 Testing ${scenario.name}...`);
    
    // Create a copy of the template
    const testInput = JSON.parse(JSON.stringify(template));
    
    // Modify the values based on template structure
    if (testInput.functionID !== undefined) {
        testInput.functionID = scenario.functionID;
    }
    
    if (testInput.inputs && Array.isArray(testInput.inputs)) {
        testInput.inputs = scenario.inputs.map(String);
    }
    
    if (testInput.outputs && Array.isArray(testInput.outputs)) {
        testInput.outputs = scenario.outputs.map(String);
    }
    
    // Generate new nonce
    testInput.nonce = (Date.now() + index).toString();
    
    // Save and test
    fs.writeFileSync('input.json', JSON.stringify(testInput, null, 2));
    
    try {
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
            stdio: 'pipe'
        });
        console.log(`   ✅ Witness generated`);
        
        execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
            stdio: 'pipe'
        });
        console.log(`   ✅ Proof generated`);
        
        const verifyOutput = execSync('snarkjs groth16 verify verification_key.json public.json proof.json', { 
            encoding: 'utf8'
        });
        console.log(`   ✅ Verification: ${verifyOutput.includes('OK') ? 'PASSED' : 'FAILED'}`);
        
    } catch(e) {
        console.log(`   ❌ Failed: ${e.message.substring(0, 100)}`);
    }
});
