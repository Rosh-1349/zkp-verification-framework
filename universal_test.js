const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 UNIVERSAL TEST - TRIES MULTIPLE FORMATS");
console.log("==========================================\n");

// First, run demo to get reference values
execSync('node full_system_demo.js', { stdio: 'pipe' });
const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
const computedHash = publicData[0];
const demoInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));

console.log(`Hash from circuit: ${computedHash}`);
console.log(`Demo nonce: ${demoInput.nonce}`);

// Try different formats
const formats = [
    {
        name: "Format 1: No publicHash",
        data: {
            functionID: "1",
            nonce: Date.now().toString(),
            inputs: ["5", "7"],
            outputs: ["10", "14"]
        }
    },
    {
        name: "Format 2: With computed hash",
        data: {
            functionID: "1",
            nonce: Date.now().toString(),
            inputs: ["5", "7"],
            outputs: ["10", "14"],
            publicHash: computedHash
        }
    },
    {
        name: "Format 3: With demo nonce + computed hash",
        data: {
            functionID: "1",
            nonce: demoInput.nonce,
            inputs: ["5", "7"],
            outputs: ["10", "14"],
            publicHash: computedHash
        }
    },
    {
        name: "Format 4: With all demo values",
        data: demoInput
    }
];

formats.forEach((format, index) => {
    console.log(`\n📋 Testing ${format.name}...`);
    fs.writeFileSync('input.json', JSON.stringify(format.data, null, 2));
    
    try {
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
            stdio: 'pipe'
        });
        console.log(`   ✅ SUCCESS! Format ${index + 1} works!`);
        console.log(`   Working format: ${JSON.stringify(format.data)}`);
        
        // Save working format
        fs.writeFileSync('working_format.json', JSON.stringify(format.data, null, 2));
        
    } catch(e) {
        console.log(`   ❌ Failed`);
    }
});
