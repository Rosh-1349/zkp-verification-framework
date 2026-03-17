const fs = require("fs");
const { execSync } = require("child_process");
const { hashState } = require("./poseidon_field");

console.log("\n WORKING VERSION - FIELD CORRECT HASH");
console.log("========================================\n");

async function main() {

    const input = {
        functionID: "1",
        nonce: Date.now().toString(),
        inputs: ["5","7"],
        outputs: ["10","14"]
    };

    // THIS is the real fix
    input.publicHash = await hashState(
        input.functionID,
        input.nonce,
        input.inputs,
        input.outputs
    );

    console.log("Correct Poseidon Field Hash:", input.publicHash);

    fs.writeFileSync("input.json", JSON.stringify(input, null, 2));

    try {
        console.log("\n Generating witness...");
        execSync("cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns", {stdio:"inherit"});

        console.log("\n Generating proof...");
        execSync("snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json", {stdio:"inherit"});

        console.log("\n Verifying proof...");
        execSync("snarkjs groth16 verify verification_key.json public.json proof.json", {stdio:"inherit"});

    } catch(e) {
        console.log("\n Error:", e.message);
    }
}

main();
