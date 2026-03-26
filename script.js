const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyListEl = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const keysWrap = document.querySelector(".keys");

let expression = "0";
let history = [];

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Ошибка";
  }

  return String(Number(value.toFixed(10)));
}

function sanitize(exp) {
  return exp.replace(/×/g, "*").replace(/÷/g, "/");
}

function isOperator(char) {
  return ["+", "-", "*", "/"].includes(char);
}

function canAddDot(exp) {
  const parts = exp.split(/[+\-*/]/);
  const last = parts[parts.length - 1];
  return !last.includes(".");
}

function updateDisplay() {
  expressionEl.textContent = expression;

  const value = evaluateExpression(expression);
  resultEl.textContent = value;
}

function evaluateExpression(exp) {
  try {
    const cleaned = sanitize(exp);

    if (!/^[0-9+\-*/.()\s]+$/.test(cleaned)) {
      return "Ошибка";
    }

    const final = Function(`"use strict"; return (${cleaned})`)();
    return formatNumber(final);
  } catch {
    return "Ошибка";
  }
}

function appendValue(val) {
  if (/^[0-9]$/.test(val)) {
    if (expression === "0") {
      expression = val;
    } else {
      expression += val;
    }
    updateDisplay();
    return;
  }

  if (val === ".") {
    if (!canAddDot(expression)) {
      return;
    }

    const lastChar = expression[expression.length - 1];
    if (isOperator(lastChar)) {
      expression += "0.";
    } else {
      expression += ".";
    }

    updateDisplay();
    return;
  }

  if (isOperator(val)) {
    const lastChar = expression[expression.length - 1];
    if (isOperator(lastChar)) {
      expression = expression.slice(0, -1) + val;
    } else {
      expression += val;
    }

    updateDisplay();
  }
}

function clearAll() {
  expression = "0";
  updateDisplay();
}

function backspace() {
  if (expression.length <= 1) {
    expression = "0";
  } else {
    expression = expression.slice(0, -1);
  }
  updateDisplay();
}

function makePercent() {
  const value = evaluateExpression(expression);
  if (value === "Ошибка") {
    return;
  }

  expression = formatNumber(Number(value) / 100);
  updateDisplay();
}

function toggleSign() {
  const value = evaluateExpression(expression);
  if (value === "Ошибка") {
    return;
  }

  expression = formatNumber(Number(value) * -1);
  updateDisplay();
}

function renderHistory() {
  historyListEl.innerHTML = "";

  if (!history.length) {
    const li = document.createElement("li");
    li.textContent = "Пока пусто";
    historyListEl.appendChild(li);
    return;
  }

  for (const item of history) {
    const li = document.createElement("li");
    li.textContent = `${item.exp} = ${item.value}`;
    historyListEl.appendChild(li);
  }
}

function calculate() {
  const value = evaluateExpression(expression);
  if (value === "Ошибка") {
    resultEl.textContent = value;
    return;
  }

  history.unshift({ exp: expression, value });
  if (history.length > 8) {
    history = history.slice(0, 8);
  }

  expression = value;
  updateDisplay();
  renderHistory();
}

function handleAction(action) {
  if (action === "clear") {
    clearAll();
    return;
  }

  if (action === "backspace") {
    backspace();
    return;
  }

  if (action === "percent") {
    makePercent();
    return;
  }

  if (action === "sign") {
    toggleSign();
    return;
  }

  if (action === "equals") {
    calculate();
  }
}

keysWrap.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const value = target.dataset.value;
  const action = target.dataset.action;

  if (value) {
    appendValue(value);
  }

  if (action) {
    handleAction(action);
  }
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    appendValue(event.key);
    return;
  }

  if (["+", "-", "*", "/", "."].includes(event.key)) {
    appendValue(event.key);
    return;
  }

  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
    return;
  }

  if (event.key === "Backspace") {
    backspace();
    return;
  }

  if (event.key === "Escape") {
    clearAll();
  }
});

updateDisplay();
renderHistory();
