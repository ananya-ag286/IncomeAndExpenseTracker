const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Scholarship', 'Pocket Money', 'Other'],
  expense: ['Food', 'Travel', 'Shopping', 'Education', 'Entertainment', 'Bills', 'Other']
};

const STORAGE_KEY = 'income_expense_transactions';
const THEME_KEY = 'income_expense_theme';
const EXCHANGE_RATE_URL = 'https://api.frankfurter.dev/v2/rate/INR/USD';

const transactionForm = document.getElementById('transactionForm');
const formHeading = document.getElementById('formHeading');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const descriptionError = document.getElementById('descriptionError');
const amountError = document.getElementById('amountError');
const typeError = document.getElementById('typeError');
const categoryError = document.getElementById('categoryError');
const dateError = document.getElementById('dateError');

const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const availableBalanceEl = document.getElementById('availableBalance');

const transactionListEl = document.getElementById('transactionList');
const transactionCountEl = document.getElementById('transactionCount');
const emptyStateEl = document.getElementById('emptyState');
const emptyStateTitleEl = document.getElementById('emptyStateTitle');
const emptyStateTextEl = document.getElementById('emptyStateText');
const categorySummaryListEl = document.getElementById('categorySummaryList');
const statusMessageEl = document.getElementById('statusMessage');

const filterButtons = document.querySelectorAll('.filter-btn');
const categoryFilterSelect = document.getElementById('categoryFilter');
const searchInput = document.getElementById('searchInput');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const themeToggleBtn = document.getElementById('themeToggle');
const refreshRateBtn = document.getElementById('refreshRateBtn');
const conversionInrBalanceEl = document.getElementById('conversionInrBalance');
const conversionUsdBalanceEl = document.getElementById('conversionUsdBalance');
const exchangeRateTextEl = document.getElementById('exchangeRateText');
const conversionLoadingEl = document.getElementById('conversionLoading');
const conversionErrorEl = document.getElementById('conversionError');

let transactions = loadTransactions();
let editingId = null;
let currentTypeFilter = 'all';
let statusTimeout = null;
let currentExchangeRate = null;
let isFetchingRate = false;
let rateErrorMessage = '';

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  currencyDisplay: 'symbol',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'symbol',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatCurrency(amount) {
  const normalized = amount === 0 ? 0 : amount;
  return inrFormatter.format(normalized);
}

function formatUsdCurrency(amount) {
  const normalized = amount === 0 ? 0 : amount;
  return usdFormatter.format(normalized);
}

function getCurrentBalance() {
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  return totalIncome - totalExpense;
}

function calculateConvertedBalance(inrAmount, exchangeRate) {
  if (typeof exchangeRate !== 'number' || !Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    return null;
  }
  return inrAmount * exchangeRate;
}

function handleExchangeRateError(error) {
  currentExchangeRate = null;
  rateErrorMessage = 'Unable to load the live INR to USD exchange rate right now. Please try refreshing.';
}

function updateConversionCard() {
  const balance = getCurrentBalance();
  conversionInrBalanceEl.textContent = formatCurrency(balance);

  conversionInrBalanceEl.classList.remove('income-text', 'expense-text');
  if (balance > 0) {
    conversionInrBalanceEl.classList.add('income-text');
  } else if (balance < 0) {
    conversionInrBalanceEl.classList.add('expense-text');
  }

  refreshRateBtn.disabled = isFetchingRate;
  refreshRateBtn.classList.toggle('is-loading', isFetchingRate);

  if (isFetchingRate) {
    conversionLoadingEl.classList.remove('hidden');
    conversionErrorEl.classList.add('hidden');
    conversionErrorEl.textContent = '';
    return;
  }

  conversionLoadingEl.classList.add('hidden');

  if (rateErrorMessage) {
    conversionErrorEl.textContent = rateErrorMessage;
    conversionErrorEl.classList.remove('hidden');
    conversionUsdBalanceEl.textContent = '--';
    conversionUsdBalanceEl.classList.remove('income-text', 'expense-text');
    exchangeRateTextEl.textContent = '1 INR = -- USD';
    return;
  }

  conversionErrorEl.classList.add('hidden');
  conversionErrorEl.textContent = '';

  const convertedBalance = calculateConvertedBalance(balance, currentExchangeRate);
  if (convertedBalance === null) {
    conversionUsdBalanceEl.textContent = '--';
    conversionUsdBalanceEl.classList.remove('income-text', 'expense-text');
    exchangeRateTextEl.textContent = '1 INR = -- USD';
    return;
  }

  conversionUsdBalanceEl.textContent = formatUsdCurrency(convertedBalance);
  conversionUsdBalanceEl.classList.remove('income-text', 'expense-text');
  if (convertedBalance > 0) {
    conversionUsdBalanceEl.classList.add('income-text');
  } else if (convertedBalance < 0) {
    conversionUsdBalanceEl.classList.add('expense-text');
  }

  exchangeRateTextEl.textContent = `1 INR = ${currentExchangeRate.toFixed(6)} USD`;
}

async function fetchExchangeRate() {
  if (isFetchingRate) {
    return;
  }

  isFetchingRate = true;
  rateErrorMessage = '';
  updateConversionCard();

  try {
    const response = await fetch(EXCHANGE_RATE_URL);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const data = await response.json();
    if (!data || typeof data.rate !== 'number' || !Number.isFinite(data.rate) || data.rate <= 0) {
      throw new Error('Invalid exchange rate data.');
    }

    currentExchangeRate = data.rate;
  } catch (error) {
    handleExchangeRateError(error);
  } finally {
    isFetchingRate = false;
    updateConversionCard();
  }
}

function formatDate(dateString) {
  const parts = dateString.split('-');
  if (parts.length !== 3) {
    return dateString;
  }
  const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showStatusMessage(message) {
  clearTimeout(statusTimeout);
  statusMessageEl.textContent = message;
  statusMessageEl.classList.remove('hidden');
  statusTimeout = setTimeout(() => {
    statusMessageEl.classList.add('hidden');
  }, 3000);
}

function populateCategoryOptions(type, selectedCategory = '') {
  const options = CATEGORIES[type] || [];
  categorySelect.innerHTML = '<option value="">Select category</option>';

  options.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    if (category === selectedCategory) {
      option.selected = true;
    }
    categorySelect.appendChild(option);
  });
}

function populateCategoryFilter() {
  const previousValue = categoryFilterSelect.value;
  let availableCategories = [];

  if (currentTypeFilter === 'all') {
    const combined = [...CATEGORIES.income, ...CATEGORIES.expense];
    availableCategories = combined.filter((item, index) => combined.indexOf(item) === index);
  } else {
    availableCategories = CATEGORIES[currentTypeFilter] || [];
  }

  categoryFilterSelect.innerHTML = '<option value="all">All Categories</option>';
  availableCategories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilterSelect.appendChild(option);
  });

  if (availableCategories.includes(previousValue)) {
    categoryFilterSelect.value = previousValue;
  } else {
    categoryFilterSelect.value = 'all';
  }
}

function clearFormErrors() {
  const fields = [descriptionInput, amountInput, typeSelect, categorySelect, dateInput];
  const errors = [descriptionError, amountError, typeError, categoryError, dateError];

  fields.forEach((field) => field.classList.remove('input-error'));
  errors.forEach((errorEl) => {
    errorEl.textContent = '';
  });
}

function validateForm() {
  clearFormErrors();
  let isValid = true;

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeSelect.value;
  const category = categorySelect.value;
  const date = dateInput.value;

  if (!description) {
    descriptionError.textContent = 'Please enter a description.';
    descriptionInput.classList.add('input-error');
    isValid = false;
  }

  if (!amountInput.value || Number.isNaN(amount) || amount <= 0) {
    amountError.textContent = 'Enter a valid amount greater than 0.';
    amountInput.classList.add('input-error');
    isValid = false;
  }

  if (type !== 'income' && type !== 'expense') {
    typeError.textContent = 'Please select a transaction type.';
    typeSelect.classList.add('input-error');
    isValid = false;
  }

  if (!category) {
    categoryError.textContent = 'Please select a category.';
    categorySelect.classList.add('input-error');
    isValid = false;
  }

  if (!date) {
    dateError.textContent = 'Please select a date.';
    dateInput.classList.add('input-error');
    isValid = false;
  }

  return isValid;
}

function resetForm() {
  transactionForm.reset();
  typeSelect.value = 'expense';
  populateCategoryOptions('expense');
  dateInput.value = getTodayDate();
  editingId = null;
  formHeading.textContent = 'Add Transaction';
  submitBtn.textContent = 'Add Transaction';
  cancelEditBtn.classList.add('hidden');
  clearFormErrors();
}

function getFilteredTransactions() {
  const selectedCategory = categoryFilterSelect.value;
  const searchTerm = searchInput.value.trim().toLowerCase();

  return transactions
    .filter((transaction) => {
      const matchesType = currentTypeFilter === 'all' || transaction.type === currentTypeFilter;
      const matchesCategory = selectedCategory === 'all' || transaction.category === selectedCategory;
      const matchesSearch = transaction.description.toLowerCase().includes(searchTerm);
      return matchesType && matchesCategory && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

function renderSummary() {
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpenseEl.textContent = formatCurrency(totalExpense);
  availableBalanceEl.textContent = formatCurrency(balance);

  availableBalanceEl.classList.remove('income-text', 'expense-text');
  if (balance > 0) {
    availableBalanceEl.classList.add('income-text');
  } else if (balance < 0) {
    availableBalanceEl.classList.add('expense-text');
  }

  exportCsvBtn.disabled = transactions.length === 0;
  updateConversionCard();
}

function renderTransactions() {
  const filtered = getFilteredTransactions();
  const countLabel = filtered.length === 1 ? '1 transaction' : `${filtered.length} transactions`;
  transactionCountEl.textContent = countLabel;

  if (filtered.length === 0) {
    transactionListEl.innerHTML = '';
    emptyStateEl.classList.remove('hidden');

    if (transactions.length === 0) {
      emptyStateTitleEl.textContent = 'No transactions yet';
      emptyStateTextEl.textContent = 'Add your first income or expense using the form to start tracking your finances.';
    } else {
      emptyStateTitleEl.textContent = 'No matching transactions';
      emptyStateTextEl.textContent = 'Try adjusting your filters or search keyword to view transactions.';
    }
    return;
  }

  emptyStateEl.classList.add('hidden');

  const markup = filtered
    .map((transaction) => {
      const { id, description, amount, type, category, date } = transaction;
      const sign = type === 'income' ? '+' : '-';
      const amountClass = type === 'income' ? 'income-text' : 'expense-text';
      const editingClass = editingId === id ? 'editing' : '';
      const typeLabel = type === 'income' ? 'Income' : 'Expense';

      return `
        <article class="transaction-item ${type} ${editingClass}">
          <div class="transaction-info">
            <div class="transaction-title-row">
              <span class="transaction-description">${escapeHtml(description)}</span>
              <span class="type-pill ${type}">${typeLabel}</span>
            </div>
            <div class="transaction-meta">
              <span>${escapeHtml(category)}</span>
              <span>•</span>
              <span>${formatDate(date)}</span>
            </div>
          </div>

          <div class="transaction-right">
            <span class="transaction-amount ${amountClass}">${sign}${formatCurrency(amount)}</span>
            <div class="transaction-actions">
              <button type="button" class="action-btn edit-btn" data-action="edit" data-id="${id}">Edit</button>
              <button type="button" class="action-btn delete-btn" data-action="delete" data-id="${id}">Delete</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  transactionListEl.innerHTML = markup;
}

function renderCategorySummary() {
  const expenses = transactions.filter((item) => item.type === 'expense');

  if (expenses.length === 0) {
    categorySummaryListEl.innerHTML = '<p class="category-empty">Add expense transactions to view category totals.</p>';
    return;
  }

  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const grouped = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(grouped).sort((a, b) => b[1] - a[1]);

  categorySummaryListEl.innerHTML = sortedCategories
    .map(([category, amount]) => {
      const percentage = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
      return `
        <div class="category-item">
          <div class="category-item-header">
            <span class="category-item-name">${escapeHtml(category)}</span>
            <span class="category-item-meta">${formatCurrency(amount)} (${percentage}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${percentage}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderApp() {
  renderSummary();
  renderTransactions();
  renderCategorySummary();
}

function startEditTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction) {
    return;
  }

  editingId = id;
  descriptionInput.value = transaction.description;
  amountInput.value = transaction.amount;
  typeSelect.value = transaction.type;
  populateCategoryOptions(transaction.type, transaction.category);
  dateInput.value = transaction.date;

  formHeading.textContent = 'Edit Transaction';
  submitBtn.textContent = 'Update Transaction';
  cancelEditBtn.classList.remove('hidden');
  clearFormErrors();
  renderTransactions();
  descriptionInput.focus();
}

function deleteTransaction(id) {
  transactions = transactions.filter((item) => item.id !== id);
  if (editingId === id) {
    resetForm();
  }
  saveTransactions();
  renderApp();
  showStatusMessage('Transaction deleted.');
}

function exportToCsv() {
  if (transactions.length === 0) {
    showStatusMessage('No transactions available to export.');
    return;
  }

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const headers = ['Date', 'Description', 'Type', 'Category', 'Amount (INR)'];
  const rows = sorted.map((item) => {
    const safeDescription = `"${item.description.replace(/"/g, '""')}"`;
    const safeCategory = `"${item.category.replace(/"/g, '""')}"`;
    const safeAmount = `"${formatCurrency(item.amount).replace(/"/g, '""')}"`;
    return [item.date, safeDescription, item.type, safeCategory, safeAmount].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'transactions.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showStatusMessage('Transactions exported to CSV.');
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
  }
}

typeSelect.addEventListener('change', () => {
  populateCategoryOptions(typeSelect.value);
  categoryError.textContent = '';
  categorySelect.classList.remove('input-error');
});

[descriptionInput, amountInput, categorySelect, dateInput].forEach((input) => {
  input.addEventListener('input', () => {
    input.classList.remove('input-error');
    const errorEl = document.getElementById(`${input.id}Error`);
    if (errorEl) {
      errorEl.textContent = '';
    }
  });
});

transactionForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const newTransactionData = {
    description: descriptionInput.value.trim(),
    amount: Number(Number(amountInput.value).toFixed(2)),
    type: typeSelect.value,
    category: categorySelect.value,
    date: dateInput.value
  };

  if (editingId !== null) {
    transactions = transactions.map((item) =>
      item.id === editingId ? { ...item, ...newTransactionData } : item
    );
    showStatusMessage('Transaction updated.');
  } else {
    transactions.push({
      id: Date.now() * 1000 + Math.floor(Math.random() * 1000),
      ...newTransactionData
    });
    showStatusMessage('Transaction added.');
  }

  saveTransactions();
  resetForm();
  renderApp();
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
  renderTransactions();
});

transactionListEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const id = Number(button.dataset.id);

  if (action === 'edit') {
    startEditTransaction(id);
  } else if (action === 'delete') {
    deleteTransaction(id);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    currentTypeFilter = button.dataset.filter;
    populateCategoryFilter();
    renderTransactions();
  });
});

categoryFilterSelect.addEventListener('change', renderTransactions);
searchInput.addEventListener('input', renderTransactions);
exportCsvBtn.addEventListener('click', exportToCsv);
refreshRateBtn.addEventListener('click', fetchExchangeRate);

themeToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
});

applySavedTheme();
populateCategoryOptions(typeSelect.value);
populateCategoryFilter();
dateInput.value = getTodayDate();
renderApp();
fetchExchangeRate();
