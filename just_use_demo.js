const fs = require('fs');
const { execSync } = require('child_process');

console.log("\n🔷 SIMPLE SOLUTION - USE DEMO'S APPROACH");
console.log("======================================\n");

// Instead of trying to understand the circuit,
// let's just run the demo for each scenario by modifying the demo file

const scenarios = [
    { name: "Railway", functionID: "1", inputs: [5,7], outputs: [10,14] },
    { name: "IoT", functionID: "2", inputs: [25,30], outputs: [35,40] },
    { name: "Cloud", functionID: "3", inputs: [100,200], outputs: [110,210] }
];

// Create a modified demo for each scenario
scenarios.forEach((scenario, index) => {
    console.log(`\n📋 Testing ${scenario.name}...`);
    
    // Read the original demo
    let demoContent = fs.readFileSync('full_system_demo.js', 'utf8');
    
    // Replace the input values
    demoContent = demoContent.replace(
        /functionID: ["']\d["']/,
        `functionID: "${scenario.functionID}"`
    );
    demoContent = demoContent.replace(
        /inputs: \[\s*["']\d["'],\s*["']\d["']\s*\]/,
        `inputs: ["${scenario.inputs[0]}", "${scenario.inputs[1]}"]`
    );
    demoContent = demoContent.replace(
        /outputs: \[\s*["']\d["'],\s*["']\d["']\s*\]/,
        `outputs: ["${scenario.outputs[0]}", "${scenario.outputs[1]}"]`
    );
    
    // Save and run
    fs.writeFileSync(`demo_${scenario.name.toLowerCase()}.js`, demoContent);
    
    try {
        execSync(`node demo_${scenario.name.toLowerCase()}.js`, { stdio: 'pipe' });
        console.log(`   ✅ ${scenario.name} demo ran successfully`);
        
        // Save the proof for this scenario
        if (fs.existsSync('proof.json')) {
            fs.copyFileSync('proof.json', `proof_${scenario.name.toLowerCase()}.json`);
            fs.copyFileSync('public.json', `public_${scenario.name.toLowerCase()}.json`);
            console.log(`   ✅ Saved proof for ${scenario.name}`);
        }
    } catch(e) {
        console.log(`   ❌ Failed: ${e.message.substring(0, 100)}`);
    }
});

console.log("\n✅ All demos executed");
console.log("\n📊 Check the generated proof files:");
scenarios.forEach(scenario => {
    const proofFile = `proof_${scenario.name.toLowerCase()}.json`;
    if (fs.existsSync(proofFile)) {
        console.log(`   - ${proofFile}`);
    }
});

