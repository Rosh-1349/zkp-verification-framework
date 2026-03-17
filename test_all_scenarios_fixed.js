const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

console.log("\n🔷 TESTING ALL SCENARIOS - FIXED VERSION");
console.log("==========================================\n");

// Load policy engine and nonce store
let policyEngine, nonceStore;
try {
    policyEngine = require('./policy_engine');
    nonceStore = require('./nonce_store');
    console.log("✅ Policy engine and nonce store loaded");
    if (nonceStore.clear) nonceStore.clear();
} catch(e) {
    console.log("❌ Failed to load modules:", e.message);
    process.exit(1);
}

// Get all scenario files
const scenariosDir = './scenarios';
if (!fs.existsSync(scenariosDir)) {
    console.log("❌ Scenarios folder not found!");
    process.exit(1);
}

const scenarioFiles = fs.readdirSync(scenariosDir).filter(f => f.endsWith('.json'));
console.log(`📁 Found ${scenarioFiles.length} test scenarios:\n`);

if (scenarioFiles.length === 0) {
    console.log("❌ No scenario files found!");
    process.exit(1);
}

// Results table
const results = [];

// Test each scenario
scenarioFiles.forEach((file, index) => {
    const scenarioPath = path.join(scenariosDir, file);
    const scenario = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    
    console.log(`\n📋 Test ${index + 1}: ${scenario.name}`);
    console.log(`   Description: ${scenario.description}`);
    console.log(`   Security Level: ${scenario.securityLevel}`);
    
    try {
        // Create input in the format that works with your circuit
        // YOU NEED TO ADJUST THIS BASED ON DIAGNOSTIC RESULTS
        const inputData = {
            // This is a GUESS - replace with actual format from diagnostic
            in1: scenario.inputs[0].toString(),
            in2: scenario.inputs[1].toString(),
            out1: scenario.expectedOutputs[0].toString(),
            out2: scenario.expectedOutputs[1].toString(),
            functionId: scenario.functionID,
            nonce: (Date.now() + index).toString(),
            extra: "0"
        };
        
        fs.writeFileSync('input.json', JSON.stringify(inputData, null, 2));
        console.log("   ✅ Input file created");
        
        // Measure proof time
        const startTime = Date.now();
        
        // Generate witness
        console.log("   Generating witness...");
        execSync('cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns', { 
            stdio: 'pipe',
            encoding: 'utf8'
        });
        
        // Generate proof
        console.log("   Generating proof...");
        execSync('snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json', { 
            stdio: 'pipe',
            encoding: 'utf8'
        });
        
        const proofTime = Date.now() - startTime;
        
        // Verify proof
        console.log("   Verifying proof...");
        const verifyOutput = execSync('snarkjs groth16 verify verification_key.json public.json proof.json', { 
            encoding: 'utf8'
        });
        const proofValid = verifyOutput.includes('OK');
        
        // Policy validation
        const policyValid = policyEngine.validate(
            scenario.functionID,
            scenario.inputs,
            scenario.expectedOutputs
        );
        
        // Nonce check
        const nonceValid = nonceStore.add(inputData.nonce);
        
        // Store result
        const status = (proofValid && policyValid && nonceValid) ? '✅ PASS' : '❌ FAIL';
        results.push({
            scenario: scenario.name,
            proofValid,
            policyValid,
            nonceValid,
            proofTime,
            status
        });
        
        console.log(`   Proof Time: ${proofTime}ms`);
        console.log(`   Proof Valid: ${proofValid ? '✅' : '❌'}`);
        console.log(`   Policy Valid: ${policyValid ? '✅' : '❌'}`);
        console.log(`   Status: ${status}`);
        
    } catch(e) {
        console.log(`   ❌ ERROR: ${e.message.substring(0, 100)}...`);
        results.push({
            scenario: scenario.name,
            proofValid: false,
            policyValid: false,
            nonceValid: false,
            proofTime: 0,
            status: '❌ ERROR'
        });
    }
});

// Print summary table
console.log("\n🔷 MULTI-SCENARIO TEST SUMMARY");
console.log("┌─────────────────────────────┬──────────┬──────────┬──────────┬─────────────┐");
console.log("│ Scenario                    │ Proof    │ Policy   │ Nonce    │ Status      │");
console.log("├─────────────────────────────┼──────────┼──────────┼──────────┼─────────────┤");

results.forEach(r => {
    const scenarioName = r.scenario.length > 27 ? r.scenario.substring(0, 24) + "..." : r.scenario.padEnd(27);
    console.log(`│ ${scenarioName} │ ${r.proofValid ? '✅' : '❌'}        │ ${r.policyValid ? '✅' : '❌'}        │ ${r.nonceValid ? '✅' : '❌'}        │ ${r.status.padEnd(11)} │`);
});

console.log("└─────────────────────────────┴──────────┴──────────┴──────────┴─────────────┘");

const passCount = results.filter(r => r.status.includes('PASS')).length;
console.log(`\n📊 Results: ${passCount}/${results.length} scenarios PASSED`);
