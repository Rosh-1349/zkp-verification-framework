const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔍 DIAGNOSING CIRCUIT INPUT REQUIREMENTS");
console.log("=========================================\n");

// Check if circuit file exists
if (fs.existsSync('circuits/state_proof.circom')) {
    console.log("📄 Reading circuit file...");
    const circuit = fs.readFileSync('circuits/state_proof.circom', 'utf8');
    
    // Find all signal inputs
    const inputMatches = circuit.match(/signal input ([^;]+);/g) || [];
    console.log(`\nFound ${inputMatches.length} input declarations:`);
    inputMatches.forEach((match, i) => {
        console.log(`  ${i+1}. ${match.trim()}`);
    });
    
    // Look for the main component
    const mainMatch = circuit.match(/component main = ([^(]+)\(([^)]*)\)/);
    if (mainMatch) {
        console.log(`\nMain component: ${mainMatch[1]} with params: ${mainMatch[2]}`);
    }
}

// Check a working input file if it exists
if (fs.existsSync('input.json')) {
    console.log("\n📄 Current input.json content:");
    const input = JSON.parse(fs.readFileSync('input.json', 'utf8'));
    console.log(JSON.stringify(input, null, 2));
    console.log(`\nNumber of fields: ${Object.keys(input).length}`);
}

// Try to get R1CS info
try {
    console.log("\n📊 R1CS Information:");
    const r1csInfo = execSync('snarkjs r1cs info state_proof.r1cs', { encoding: 'utf8' });
    console.log(r1csInfo);
} catch(e) {
    console.log("Could not get R1CS info");
}
