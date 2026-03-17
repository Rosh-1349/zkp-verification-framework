const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔍 CHECKING WHAT CIRCUIT DEMO USES");
console.log("===================================\n");

// Look at full_system_demo.js content
const demoContent = fs.readFileSync('full_system_demo.js', 'utf8');
console.log("Looking for circuit references in demo...");

const circuitMatches = demoContent.match(/state_proof|circuit|circom/g);
if (circuitMatches) {
    console.log("Found references:", [...new Set(circuitMatches)]);
}

// Check if demo uses a different circuit file
if (demoContent.includes('state_proof')) {
    console.log("\n✅ Demo references state_proof circuit");
}

// Look for any other .circom files
console.log("\n📁 Other circuit files:");
const files = fs.readdirSync('circuits');
files.forEach(file => {
    if (file.endsWith('.circom')) {
        console.log(`   - ${file}`);
    }
});

// Check if there's a different version of the circuit
if (fs.existsSync('circuits/state_proof.circom')) {
    const ourCircuit = fs.readFileSync('circuits/state_proof.circom', 'utf8');
    console.log("\n📄 Our circuit first 10 lines:");
    ourCircuit.split('\n').slice(0, 10).forEach((line, i) => {
        console.log(`${i+1}: ${line}`);
    });
}

// Try to find where the hash in demo comes from
console.log("\n🔬 Looking at demo's input.json creation...");
const inputMatch = demoContent.match(/input\.json.*?({[^}]+})/s);
if (inputMatch) {
    console.log("Demo creates input.json with:", inputMatch[1]);
}
