// ==========================================
// 1. CALCULATOR LOGIC
// ==========================================

let currentInput = "0";
let previousInput = "";
let operation = null;
let resetScreen = false;

const display = document.getElementById("calcDisplay");
const historyDisplay = document.getElementById("calcHistory");

function updateDisplay() {
    display.textContent = currentInput;
    historyDisplay.textContent = previousInput + (operation ? ` ${operation} ` : "");
}

function appendNumber(num) {
    if (currentInput === "0" || resetScreen) {
        currentInput = num;
        resetScreen = false;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function appendDecimal(dot) {
    if (resetScreen) {
        currentInput = "0";
        resetScreen = false;
    }
    if (!currentInput.includes(dot)) {
        currentInput += dot;
    }
    updateDisplay();
}

function appendOperator(op) {
    if (operation !== null) calculateResult();
    previousInput = currentInput;
    operation = op;
    resetScreen = true;
    updateDisplay();
}

function calculateResult() {
    if (operation === null || resetScreen) return;
    let result;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);

    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
        case "+":
            result = prev + current;
            break;
        case "-":
            result = prev - current;
            break;
        case "*":
            result = prev * current;
            break;
        case "/":
            result = current === 0 ? "Error" : prev / current;
            break;
        case "%":
            result = prev % current;
            break;
        default:
            return;
    }

    currentInput = String(result);
    operation = null;
    previousInput = "";
    resetScreen = true;
    updateDisplay();
}

function clearCalculator() {
    currentInput = "0";
    previousInput = "";
    operation = null;
    updateDisplay();
}

function deleteDigit() {
    if (currentInput.length === 1 || resetScreen) {
        currentInput = "0";
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}


// ==========================================
// 2. PUBLIC API INTEGRATION (Currency Converter)
// ==========================================

async function convertCurrency() {
    const amount = document.getElementById("amountInput").value;
    const from = document.getElementById("fromCurrency").value;
    const to = document.getElementById("toCurrency").value;
    const resultBox = document.getElementById("apiResult");
    const statusBox = document.getElementById("apiStatus");

    if (amount === "" || isNaN(amount)) {
        resultBox.textContent = "Invalid amount";
        statusBox.textContent = "";
        return;
    }

    resultBox.textContent = "Fetching rates...";
    statusBox.textContent = "";

    try {
        // Free live exchange rate endpoint
        const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
        
        if (!response.ok) {
            throw new Error("Failed to fetch exchange rates");
        }

        const data = await response.json();
        const rate = data.rates[to];
        
        if (!rate) {
            throw new Error("Currency rate not available");
        }

        const convertedAmount = (amount * rate).toFixed(2);
        resultBox.textContent = `${convertedAmount} ${to}`;
        statusBox.textContent = `Live rate: 1 ${from} = ${rate.toFixed(4)} ${to}`;

    } catch (error) {
        console.error(error);
        resultBox.textContent = "API Error";
        statusBox.textContent = "Could not connect to exchange rate server.";
    }
}

// Run currency converter on initial page load
document.addEventListener("DOMContentLoaded", () => {
    convertCurrency();
});