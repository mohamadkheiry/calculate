// ===== Calculator State =====
let currentInput = '0';
let expression = '';
let lastResult = null;
let shouldResetInput = false;
let memoryValue = 0;
let calculationHistory = [];
let isScientific = false;
let openParens = 0;

// ===== DOM Elements =====
const resultDisplay = document.getElementById('resultDisplay');
const expressionDisplay = document.getElementById('expressionDisplay');
const historyDisplay = document.getElementById('historyDisplay');
const historyList = document.getElementById('historyList');
const historyPanel = document.getElementById('historyPanel');

// ===== Display Update =====
function updateDisplay() {
    let displayValue = currentInput;
    
    // Format large numbers
    if (!isNaN(displayValue) && displayValue !== '' && !displayValue.endsWith('.')) {
        const num = parseFloat(displayValue);
        if (Math.abs(num) < 1e15 && !displayValue.includes('e')) {
            displayValue = Number(displayValue).toLocaleString('en-US', {
                maximumFractionDigits: 12
            });
        }
    }
    
    resultDisplay.textContent = displayValue;
    
    // Auto-size font for long numbers
    const len = displayValue.length;
    if (len > 15) {
        resultDisplay.style.fontSize = '24px';
    } else if (len > 12) {
        resultDisplay.style.fontSize = '30px';
    } else if (len > 9) {
        resultDisplay.style.fontSize = '34px';
    } else {
        resultDisplay.style.fontSize = '';
    }
}

function updateExpression(expr) {
    expressionDisplay.textContent = expr || '';
}

// ===== Number Input =====
function addNumber(num) {
    if (shouldResetInput) {
        currentInput = num;
        shouldResetInput = false;
    } else {
        if (currentInput === '0' && num !== '.') {
            currentInput = num;
        } else {
            currentInput += num;
        }
    }
    updateDisplay();
}

// ===== Decimal Point =====
function addDecimal() {
    if (shouldResetInput) {
        currentInput = '0.';
        shouldResetInput = false;
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

// ===== Operators =====
function addOperator(op) {
    if (lastResult !== null && shouldResetInput) {
        expression = lastResult + ' ' + getDisplayOp(op) + ' ';
    } else {
        expression = currentInput + ' ' + getDisplayOp(op) + ' ';
    }
    
    shouldResetInput = true;
    updateExpression(expression);
}

function getDisplayOp(op) {
    switch(op) {
        case '+': return '+';
        case '-': return '−';
        case '*': return '×';
        case '/': return '÷';
        case '^': return '^';
        default: return op;
    }
}

// ===== Functions =====
function addFunction(func) {
    if (shouldResetInput) {
        currentInput = func;
        shouldResetInput = false;
    } else if (currentInput === '0') {
        currentInput = func;
    } else {
        currentInput += func;
    }
    
    // Track parentheses
    if (func === '(') openParens++;
    if (func === ')') openParens--;
    
    updateDisplay();
}

// ===== Constants =====
function addConstant(constant) {
    switch(constant) {
        case 'pi':
            currentInput = Math.PI.toString();
            break;
        case 'e':
            currentInput = Math.E.toString();
            break;
    }
    shouldResetInput = false;
    updateDisplay();
}

// ===== Clear Functions =====
function clearAll() {
    currentInput = '0';
    expression = '';
    lastResult = null;
    shouldResetInput = false;
    openParens = 0;
    updateDisplay();
    updateExpression('');
    historyDisplay.textContent = '';
}

function clearEntry() {
    currentInput = '0';
    shouldResetInput = false;
    updateDisplay();
}

// ===== Backspace =====
function backspace() {
    if (shouldResetInput) return;
    
    currentInput = currentInput.slice(0, -1);
    if (currentInput === '' || currentInput === '-') {
        currentInput = '0';
    }
    updateDisplay();
}

// ===== Toggle Sign =====
function toggleSign() {
    if (currentInput === '0') return;
    
    if (currentInput.startsWith('-')) {
        currentInput = currentInput.substring(1);
    } else {
        currentInput = '-' + currentInput;
    }
    updateDisplay();
}

// ===== Calculate =====
function calculate() {
    if (!expression && lastResult === null) return;
    
    try {
        let fullExpression = expression + currentInput;
        let evalExpression = convertToJSExpression(fullExpression);
        
        let result = evaluateExpression(evalExpression);
        
        // Round to avoid floating point issues
        result = roundNumber(result);
        
        // Save to history
        addToHistory(fullExpression, result);
        
        // Update displays
        updateExpression(fullExpression + ' =');
        currentInput = result.toString();
        lastResult = result;
        shouldResetInput = true;
        
        updateDisplay();
        
        // Flash animation on result
        resultDisplay.classList.add('computing');
        setTimeout(() => resultDisplay.classList.remove('computing'), 300);
        
    } catch (error) {
        currentInput = 'Error';
        shouldResetInput = true;
        updateDisplay();
        setTimeout(() => {
            clearAll();
        }, 1500);
    }
}

// ===== Expression Conversion =====
function convertToJSExpression(expr) {
    return expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/\^/g, '**')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/abs\(/g, 'Math.abs(');
}

// ===== Safe Evaluation =====
function evaluateExpression(expr) {
    // Use Function constructor as a safer alternative to eval
    const func = new Function('return (' + expr + ')');
    return func();
}

// ===== Rounding =====
function roundNumber(num) {
    if (num === Infinity || num === -Infinity) {
        return 'خطا: تقسیم بر صفر';
    }
    if (isNaN(num)) {
        return 'خطا: عبارت نامعتبر';
    }
    return parseFloat(num.toPrecision(12));
}

// ===== History =====
function addToHistory(expr, result) {
    const historyItem = {
        expression: expr,
        result: result,
        timestamp: new Date()
    };
    
    calculationHistory.unshift(historyItem);
    
    // Limit history to 50 items
    if (calculationHistory.length > 50) {
        calculationHistory.pop();
    }
    
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    
    calculationHistory.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.onclick = () => loadFromHistory(index);
        div.innerHTML = `
            <div class="history-expression">${escapeHtml(item.expression)}</div>
            <div class="history-result">= ${item.result}</div>
        `;
        historyList.appendChild(div);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function loadFromHistory(index) {
    const item = calculationHistory[index];
    currentInput = item.result.toString();
    expression = '';
    shouldResetInput = true;
    updateDisplay();
    updateExpression(item.expression + ' =');
    toggleHistory();
}

function toggleHistory() {
    historyPanel.classList.toggle('open');
}

function clearHistory() {
    calculationHistory = [];
    renderHistory();
}

// ===== Mode Switching =====
function switchMode(mode) {
    const sciButtons = document.getElementById('scientificButtons');
    const basicBtn = document.getElementById('basicMode');
    const sciBtn = document.getElementById('scientificMode');
    
    if (mode === 'scientific') {
        sciButtons.classList.remove('hidden');
        basicBtn.classList.remove('active');
        sciBtn.classList.add('active');
        isScientific = true;
    } else {
        sciButtons.classList.add('hidden');
        basicBtn.classList.add('active');
        sciBtn.classList.remove('active');
        isScientific = false;
    }
}

// ===== Memory Functions =====
function memoryClear() {
    memoryValue = 0;
    showToast('MC - حافظه پاک شد');
}

function memoryRecall() {
    currentInput = memoryValue.toString();
    shouldResetInput = true;
    updateDisplay();
}

function memoryAdd() {
    const value = parseFloat(currentInput) || 0;
    memoryValue += value;
    showToast('M+ اضافه شد به حافظه: ' + memoryValue);
    shouldResetInput = true;
}

function memorySubtract() {
    const value = parseFloat(currentInput) || 0;
    memoryValue -= value;
    showToast('M− کم شد از حافظه: ' + memoryValue);
    shouldResetInput = true;
}

function memoryStore() {
    memoryValue = parseFloat(currentInput) || 0;
    showToast('MS - ذخیره در حافظه: ' + memoryValue);
    shouldResetInput = true;
}

// ===== Toast Notification =====
function showToast(message) {
    // Create toast element
    let toast = document.querySelector('.toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast-notification';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 2000);
}

// ===== Keyboard Support =====
document.addEventListener('keydown', function(e) {
    e.preventDefault();
    
    const key = e.key;
    
    // Numbers
    if (/^[0-9]$/.test(key)) {
        addNumber(key);
    }
    // Operators
    else if (key === '+') addOperator('+');
    else if (key === '-') addOperator('-');
    else if (key === '*') addOperator('*');
    else if (key === '/') addOperator('/');
    else if (key === '^') addOperator('^');
    // Decimal
    else if (key === '.' || key === ',') addDecimal();
    // Enter / Equals
    else if (key === 'Enter' || key === '=') calculate();
    // Backspace
    else if (key === 'Backspace') backspace();
    // Escape / Delete
    else if (key === 'Escape' || key === 'Delete') clearAll();
    // Parentheses
    else if (key === '(') addFunction('(');
    else if (key === ')') addFunction(')');
});

// ===== Add Toast Styles Dynamically =====
const style = document.createElement('style');
style.textContent = `
    .toast-notification {
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(30, 30, 60, 0.95);
        color: #c4b5fd;
        padding: 10px 20px;
        border-radius: 12px;
        font-size: 14px;
        z-index: 1000;
        display: none;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(100, 100, 255, 0.2);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
`;
document.head.appendChild(style);

// ===== Initialize =====
updateDisplay();
