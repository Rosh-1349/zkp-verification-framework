const fs = require("fs");
const { execSync } = require("child_process");

console.log("\n=== TRUSTED REGISTRATION PHASE ===\n");

console.log("Running correct execution to store trusted hash...\n");

// generate witness
execSync("cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns",{stdio:"inherit"});

// generate proof to extract public output
execSync("snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json",{stdio:"inherit"});

// read public hash
const publicSignals = JSON.parse(fs.readFileSync("public.json"));
const hash = publicSignals[0];

// store commitment
fs.writeFileSync("commitment.json", JSON.stringify({publicHash:hash},null,2));

console.log("\nTrusted commitment stored:");
console.log(hash);
console.log("\nServer will accept ONLY this computation in future.\n");
