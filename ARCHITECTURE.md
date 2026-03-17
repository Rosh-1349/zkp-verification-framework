# 🏗️ System Architecture Diagram

┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ │ │ │ │ │
│ PROVER │────▶│ PUBLIC NETWORK│────▶│ VERIFIER │
│ (Remote System)│ │ (Untrusted) │ │ (Test Client) │
│ │ │ │ │ │
└─────────────────┘ └─────────────────┘ └─────────────────┘
│ │
│ │
▼ ▼
┌─────────────────┐ ┌─────────────────┐
│ PHASE 1-3 │ │ PHASE 4-5 │
├─────────────────┤ ├─────────────────┤
│ • Execute Test │ │ • Receive Proof │
│ • Create Hash │ │ • Verify ZK │
│ • Generate Proof│ │ • Check Policy │
│ • Send {Proof} │──────────────────────────▶• Validate Nonce │
└─────────────────┘ (Only Proof Sent) └─────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ DATA FLOW DIAGRAM │
├─────────────────────────────────────────────────────────────┤
│ │
│ Step 1: Test Execution │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ Input │────▶│ Function│────▶│ Output │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ │
│ Step 2: Commitment Creation │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ Output │────▶│ Hash │────▶│ Commit │ │
│ │ Data │ │(SHA-256)│ │ ment │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ │
│ Step 3: ZK Proof Generation │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ Commit │────▶│ ZK │────▶│ Proof │ │
│ │ ment │ │ Circuit │ │ │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ │
│ Step 4: Verification │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ Proof │────▶│ Verify │────▶│ Accept/ │ │
│ │ │ │ │ │ Reject │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ SECURITY LAYERS │
├─────────────────────────────────────────────────────────────┤
│ │
│ Layer 1: ZK Proof │
│ • Proves commitment integrity │
│ • Zero-knowledge: no data exposure │
│ │
│ Layer 2: Policy Engine │
│ • Validates output correctness │
│ • Function-specific rules │
│ │
│ Layer 3: Nonce Store │
│ • Prevents replay attacks │
│ • Ensures message freshness │
│ │
└─────────────────────────────────────────────────────────────┘

## 📊 Component Details

| Component | Technology | Purpose |
|-----------|------------|---------|
| ZK Circuit | Circom/PLONK | Generate zero-knowledge proofs |
| Hash Function | Poseidon/SHA-256 | Create cryptographic commitments |
| Policy Engine | JavaScript | Validate execution correctness |
| Nonce Store | In-memory Set | Prevent replay attacks |
| Verifier | SnarkJS | Verify ZK proofs |

## 🔄 Complete Protocol Flow

1. **Prover executes test** → Gets output
2. **Prover creates commitment** → Hash(output + nonce)
3. **Prover generates ZK proof** → Proves knowledge without revealing
4. **Prover sends {proof, commitment}** → Over untrusted network
5. **Verifier checks proof** → Validates ZK proof
6. **Verifier checks policy** → Validates output correctness
7. **Verifier checks nonce** → Ensures freshness
8. **Final decision** → ACCEPT or REJECT
