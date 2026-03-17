// Simple policy engine to verify function correctness
const functionRegistry = {
    '1': (inputs) => { // double function
        return inputs.map(x => x * 2);
    },
    '2': (inputs) => { // add 10 function
        return inputs.map(x => x + 10);
    },
    '3': (inputs) => { // add 10 function (cloud)
        return inputs.map(x => x + 10);
    },
    '4': (inputs) => { // double function (generic)
        return inputs.map(x => x * 2);
    }
};

function validate(functionID, inputs, claimedOutputs) {
    const expected = functionRegistry[functionID](inputs.map(Number));
    const actual = claimedOutputs.map(Number);
    
    // Check if claimed outputs match expected
    for (let i = 0; i < expected.length; i++) {
        if (expected[i] !== actual[i]) {
            return false;
        }
    }
    return true;
}

function execute(functionID, inputs) {
    return functionRegistry[functionID](inputs.map(Number));
}

module.exports = { validate, execute };
