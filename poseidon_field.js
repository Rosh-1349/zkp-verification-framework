const { buildPoseidon } = require("circomlibjs");
const { Scalar } = require("ffjavascript");

let poseidon;

async function init() {
    poseidon = await buildPoseidon();
}

function F(x){
    return Scalar.e(x); // converts into field element
}

async function hashState(functionID, nonce, inputs, outputs) {
    if(!poseidon) await init();

    const arr = [
        F(functionID),
        F(nonce),
        F(inputs[0]),
        F(inputs[1]),
        F(outputs[0]),
        F(outputs[1])
    ];

    const res = poseidon(arr);
    return poseidon.F.toString(res);
}

module.exports = { hashState };
