const budgetForm = document.getElementById("budget-form");
const budgetInput = document.getElementById("budget-input");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expensesEl = document.getElementById("expenses");

const budgetStatusEl = document.getElementById("budget-status");
const budgetPercentEl = document.getElementById("budget-percent");
const progressFillEl = document.getElementById("progress-fill");

const txForm = document.getElementById("tx-form");
const typeInput = document.getElementById("type-input");
const descInput = document.getElementById("desc-input");
const amountInput = document.getElementById("amount-input");
const categoryInput = document.getElementById("category-input");
const txList = document.getElementById("tx-list");
const resetBtn = document.getElementById("reset-btn");

let transactions = JSON.parse(localStorage.getItem("ledger_transactions")) || [];
let monthlyBudget = parseFloat(localStorage.getItem("ledger_budget")) || 0;
let resetTimer = null;

if (monthlyBudget > 0) {
  budgetInput.value = monthlyBudget;
}

function formatPeso(amount) {
  return "₱" + amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function saveData() {
  localStorage.setItem("ledger_transactions", JSON.stringify(transactions));
  localStorage.setItem("ledger_budget", String(monthlyBudget));
}

function updateProgressBar(expenses) {
  if (monthlyBudget <= 0) {
    budgetStatusEl.textContent = "Set a monthly budget to track spending";
    budgetPercentEl.textContent = "0%";
    progressFillEl.style.width = "0%";
    progressFillEl.classList.remove("over-budget");
    return;
  }

  const rawPercent = Math.round((expenses / monthlyBudget) * 100);
  const barWidth = Math.min(rawPercent, 100);
  const remaining = monthlyBudget - expenses;

  progressFillEl.style.width = `${barWidth}%`;
  budgetPercentEl.textContent = `${rawPercent}%`;

  if (remaining >= 0) {
    budgetStatusEl.textContent = `${formatPeso(remaining)} remaining of ${formatPeso(monthlyBudget)}`;
    progressFillEl.classList.remove("over-budget");
  } else {
    budgetStatusEl.textContent = `Over budget by ${formatPeso(Math.abs(remaining))}`;
    progressFillEl.classList.add("over-budget");
  }
}

function updateSummary() {
  let income = 0;
  let expenses = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      expenses += tx.amount;
    }
  }

  const balance = monthlyBudget + income - expenses;

  balanceEl.textContent = formatPeso(balance);
  incomeEl.textContent = `+${formatPeso(income)}`;
  expensesEl.textContent = `-${formatPeso(expenses)}`;

  updateProgressBar(expenses);
}

function deleteTransaction(id) {
  transactions = transactions.filter((tx) => tx.id !== id);
  saveData();
  renderTransactions();
}

function renderTransactions() {
  txList.innerHTML = "";

  for (const tx of transactions) {
    const li = document.createElement("li");
    const isIncome = tx.type === "income";
    const sign = isIncome ? "+" : "-";
    const amountColor = isIncome ? "#15803d" : "#b91c1c";

    li.innerHTML = `
      <div>
        <strong style="display: block; font-weight: 500;">${tx.desc}</strong>
        <small style="color: #62626a; font-size: 12.5px;">${tx.category} • ${tx.date}</small>
      </div>
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-weight: 600; color: ${amountColor}; font-variant-numeric: tabular-nums;">
          ${sign}${formatPeso(tx.amount)}
        </span>
        <button 
          type="button" 
          class="delete-btn"
          aria-label="Delete entry"
          style="padding: 4px 9px; font-size: 12px; border-radius: 6px; background: transparent; color: #8e8e96; border: 1px solid #e6e5e0;"
        >
          ✕
        </button>
      </div>
    `;

    li.querySelector(".delete-btn").addEventListener("click", () => {
      deleteTransaction(tx.id);
    });

    txList.appendChild(li);
  }

  updateSummary();
}

txForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!desc || isNaN(amount) || amount <= 0) return;

  const newTx = {
    id: Date.now(),
    type: typeInput.value,
    desc,
    amount,
    category: categoryInput.value,
    date: new Date().toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
    }),
  };

  transactions.unshift(newTx);
  saveData();
  renderTransactions();

  descInput.value = "";
  amountInput.value = "";
  descInput.focus();
});

budgetForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = parseFloat(budgetInput.value);
  if (isNaN(value) || value < 0) return;

  monthlyBudget = value;
  saveData();
  updateSummary();
  budgetInput.blur();
});

resetBtn.addEventListener("click", () => {
  if (!resetBtn.classList.contains("confirming")) {
    resetBtn.classList.add("confirming");
    resetBtn.textContent = "Confirm?";

    resetTimer = setTimeout(() => {
      resetBtn.classList.remove("confirming");
      resetBtn.textContent = "Reset";
    }, 3000);
    return;
  }

  clearTimeout(resetTimer);
  resetBtn.classList.remove("confirming");
  resetBtn.textContent = "Reset";

  transactions = [];
  monthlyBudget = 0;
  budgetInput.value = "";
  localStorage.removeItem("ledger_transactions");
  localStorage.removeItem("ledger_budget");

  renderTransactions();
});

renderTransactions();