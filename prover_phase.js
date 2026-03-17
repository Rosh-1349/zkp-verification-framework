const { execSync } = require("child_process");

console.log("\n=== PROVER GENERATING PROOF ===\n");

try{
    execSync("cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns",{stdio:"inherit"});
    execSync("snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json",{stdio:"inherit"});
    console.log("\nProof generated successfully\n");
}catch(e){
    console.log("\nProver failed to produce valid proof\n");
}
