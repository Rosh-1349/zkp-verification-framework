const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 VERIFYING ALL GENERATED PROOFS");
console.log("================================\n");

const scenarios = ['railway', 'iot', 'cloud'];
let passed = 0;

scenarios.forEach(scenario => {
    const proofFile = `proof_${scenario}.json`;
    const publicFile = `public_${scenario}.json`;
    
    if (fs.existsSync(proofFile) && fs.existsSync(publicFile)) {
        console.log(`📋 Verifying ${scenario} proof...`);
        
        try {
            const verifyOutput = execSync(
                `snarkjs groth16 verify verification_key.json ${publicFile} ${proofFile}`, 
                { encoding: 'utf8' }
            );
            
            if (verifyOutput.includes('OK')) {
                console.log(`   ✅ ${scenario} proof VALID`);
                passed++;
            } else {
                console.log(`   ❌ ${scenario} proof INVALID`);
            }
        } catch(e) {
            console.log(`   ❌ Verification failed: ${e.message.substring(0, 50)}`);
        }
    } else {
        console.log(`❌ Missing files for ${scenario}`);
    }
});

console.log(`\n📊 Results: ${passed}/${scenarios.length} proofs verified`);
