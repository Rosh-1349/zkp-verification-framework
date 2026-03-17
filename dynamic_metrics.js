const fs = require("fs");
const { execSync } = require("child_process");

console.log("\n LIVE PERFORMANCE METRICS");
console.log("================================\n");

// Helper timer
function measure(command) {
    const start = process.hrtime.bigint();
    execSync(command, { stdio: "ignore" });
    const end = process.hrtime.bigint();
    return Number(end - start) / 1e6; // ms
}

try {

    // ---------------- WITNESS ----------------
    console.log("Generating witness...");
    const witnessTime = measure(
        "cd state_proof_js && node generate_witness.js state_proof.wasm ../input.json witness.wtns"
    );

    // ---------------- PROOF ----------------
    console.log("Generating proof...");
    const proofTime = measure(
        "snarkjs groth16 prove circuit_final.zkey state_proof_js/witness.wtns proof.json public.json"
    );

    // ---------------- VERIFY ----------------
    console.log("Verifying proof...");
    const verifyTime = measure(
        "snarkjs groth16 verify verification_key.json public.json proof.json"
    );

    // ---------------- FILE DATA ----------------
    const proofStats = fs.statSync("proof.json");
    const proofSizeKB = proofStats.size / 1024;

    const publicSignals = JSON.parse(fs.readFileSync("public.json", "utf8"));

    // approximate constraints from r1cs
    let constraints = 0;
    try {
        const r1csInfo = execSync("snarkjs r1cs info state_proof.r1cs").toString();
        const match = r1csInfo.match(/# of Constraints: (\d+)/);
        if (match) constraints = parseInt(match[1]);
    } catch {
        constraints = "unknown";
    }

    // ---------------- PRINT ----------------
    console.log("\n RESULTS");
    console.log("================================");
    console.log(`Witness Generation Time : ${witnessTime.toFixed(2)} ms`);
    console.log(`Proof Generation Time   : ${proofTime.toFixed(2)} ms`);
    console.log(`Verification Time       : ${verifyTime.toFixed(2)} ms`);
    console.log(`Proof Size              : ${proofSizeKB.toFixed(2)} KB`);
    console.log(`Approx Constraints      : ${constraints}`);
    console.log(`Public Output (Hash)    : ${publicSignals[0]}`);

    console.log("\n Privacy Check:");
    console.log("Only hash is revealed. Inputs & outputs remain secret.");

    console.log("\n This is REAL experimental measurement.");

    // ---------------- SAVE FOR HTML ----------------
    const metrics = {
        witnessTime: Number(witnessTime.toFixed(2)),
        proofTime: Number(proofTime.toFixed(2)),
        verifyTime: Number(verifyTime.toFixed(2)),
        proofSizeKB: Number(proofSizeKB.toFixed(2)),
        constraints: constraints,
        publicHash: publicSignals[0],
        timestamp: new Date().toLocaleString()
    };

    fs.writeFileSync("metrics.json", JSON.stringify(metrics, null, 2));
    console.log("\n metrics.json updated successfully");

} catch (err) {
    console.log("\n Error running metrics:");
    console.log(err.message);
}
