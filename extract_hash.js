const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔍 EXTRACTING HASH FROM WORKING DEMO");
console.log("====================================\n");

// Step 1: Run demo to generate a working proof
console.log("Running demo to generate working proof...");
try {
    execSync('node full_system_demo.js', { stdio: 'pipe' });
    console.log("✅ Demo ran successfully");
} catch(e) {
    console.log("Demo ran (continuing)");
}

// Step 2: Check what files were created
console.log("\n📁 Checking generated files:");
const files = ['input.json', 'public.json', 'proof.json'];
files.forEach(file => {
    if (fs.existsSync(file)) {
        const stats = fs.statSync(file);
        console.log(`   ✅ ${file} (${stats.size} bytes)`);
    } else {
        console.log(`   ❌ ${file} not found`);
    }
});

// Step 3: Look at the demo's input.json
if (fs.existsSync('input.json')) {
    const demoInput = JSON.parse(fs.readFileSync('input.json', 'utf8'));
    console.log("\n📄 Demo input.json:");
    console.log(JSON.stringify(demoInput, null, 2));
    
    // Check if it has publicHash
    if (demoInput.publicHash) {
        console.log(`\n✅ publicHash in demo: ${demoInput.publicHash}`);
    } else {
        console.log("\n⚠️ Demo input.json doesn't have publicHash!");
        
        // Look at the circuit again to understand
        console.log("\n🔧 The circuit must compute hash from these 6 values:");
        console.log("   - functionID");
        console.log("   - nonce");
        console.log("   - inputs[0]");
        console.log("   - inputs[1]");
        console.log("   - outputs[0]");
        console.log("   - outputs[1]");
    }
}

// Step 4: Look at public.json (contains public inputs/outputs)
if (fs.existsSync('public.json')) {
    const publicData = JSON.parse(fs.readFileSync('public.json', 'utf8'));
    console.log("\n📄 public.json (public signals):");
    console.log(publicData);
    
    // The first element is usually the public output/hash
    if (publicData.length > 0) {
        console.log(`\n✅ Public signal 0 (likely the hash): ${publicData[0]}`);
    }
}

// Step 5: Try to understand what values the circuit is hashing
console.log("\n🔬 Let's see what's in the working input:");
if (fs.existsSync('input.json')) {
    const input = JSON.parse(fs.readFileSync('input.json', 'utf8'));
    
    // The circuit hashes these 6 values in order:
    const valuesToHash = [
        input.functionID,
        input.nonce,
        input.inputs[0],
        input.inputs[1],
        input.outputs[0],
        input.outputs[1]
    ];
    
    console.log("Values being hashed (in order):");
    valuesToHash.forEach((val, i) => {
        console.log(`   ${i}: ${val}`);
    });
}
