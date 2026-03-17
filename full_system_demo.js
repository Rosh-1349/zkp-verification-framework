const { execSync } = require("child_process");

console.log("\n===============================");
console.log("HYBRID ZKP VERIFICATION DEMO");
console.log("===============================\n");

try {

    console.log("1️⃣ Running FULL PLONK Verification...\n");

    execSync(
        "node plonk_verifier_with_rules.js",
        { stdio: "inherit" }
    );

    console.log("\n2️⃣ Running LIGHTWEIGHT Verification...\n");

    execSync(
        "node lightweight_prover.js",
        { stdio: "inherit" }
    );

    execSync(
        "node lightweight_verifier.js",
        { stdio: "inherit" }
    );

    console.log("\n3️⃣ Running Benchmark Comparison...\n");

    execSync(
        "node benchmark.js",
        { stdio: "inherit" }
    );

    console.log("\n✅ COMPLETE SYSTEM EXECUTED SUCCESSFULLY");

} catch (err) {

    console.log("\n❌ Error occurred during execution");
}
