const fs = require("fs");
const { execSync } = require("child_process");

function run(cmd){
    try{
        return execSync(cmd,{stdio:'pipe'}).toString();
    }catch(e){
        return e.stdout?.toString() || e.message;
    }
}

console.log("\n==============================");
console.log(" ZERO KNOWLEDGE VERIFICATION ");
console.log("==============================\n");

const commitment = JSON.parse(fs.readFileSync("commitment.json"));
console.log("Trusted Stored Hash:");
console.log(commitment.publicHash,"\n");

console.log("Prover attempts to prove execution...\n");

console.log("Step 1 — Witness Generation");
let w = run("cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns");

if(w.includes("Error")){
    console.log("❌ REJECTED");
    console.log("Reason: Computation does not match trusted execution\n");
    process.exit(0);
}

console.log("✔ Witness consistent");

console.log("\nStep 2 — Proof Generation");
run("snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json");

console.log("\nStep 3 — Cryptographic Verification");
let v = run("snarkjs groth16 verify verification_key.json public.json proof.json");

if(v.includes("OK")){
    console.log("\n🟢 ACCEPTED");
    console.log("Execution proven correct without revealing inputs");
}else{
    console.log("\n🔴 REJECTED");
    console.log("Proof invalid");
}

console.log("\n==============================\n");
