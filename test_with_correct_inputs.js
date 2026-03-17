const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 TESTING WITH CORRECT INPUT FORMAT");
console.log("=====================================\n");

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

// Try different input formats
const testFormats = [
    {
        name: "Format 1: Simple array",
        data: [5, 7, 10, 14, 1, 12345]
    },
    {
        name: "Format 2: Object with fields",
        data: {
            functionID: "1",
            nonce: "12345",
            inputs: ["5", "7"],
            outputs: ["10", "14"]
        }
    },
    {
        name: "Format 3: Flat object",
        data: {
            in1: "5",
            in2: "7",
            out1: "10",
            out2: "14",
            functionID: "1",
            nonce: "12345",
            extra: "0"
        }
    }
];

for (const format of testFormats) {
    console.log(`\n📋 Testing ${format.name}...`);
    
    try {
        // Write input file
        fs.writeFileSync('input_test.json', JSON.stringify(format.data, null, 2));
        
        // Try to generate witness
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input_test.json witness_test.wtns', { 
            stdio: 'pipe',
            encoding: 'utf8'
        });
        
        console.log(`   ✅ SUCCESS! This format works!`);
        console.log(`   Format: ${JSON.stringify(format.data)}`);
        
        // If successful, save this format
        fs.copyFileSync('input_test.json', 'working_input.json');
        console.log(`   ✅ Saved working format to working_input.json`);
        
    } catch(e) {
        console.log(`   ❌ Failed: ${e.message.substring(0, 100)}`);
    }
}

console.log("\n✅ Testing complete. Check working_input.json if any format succeeded.");
