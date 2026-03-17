// Simple nonce store to prevent replay attacks
const usedNonces = new Set();

function add(nonce) {
    if (usedNonces.has(nonce)) {
        return false; // Replay detected!
    }
    usedNonces.add(nonce);
    return true; // Fresh nonce
}

function clear() {
    usedNonces.clear();
}

module.exports = { add, clear };
