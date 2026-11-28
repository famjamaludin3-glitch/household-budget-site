// HomeLedger's state and router: hash routes for the four pages, and
// the controls that make the site a working tool — the add-transaction
// form, the category filter, the delete buttons, the budget planner.
// The ledger lives in localStorage (with an in-memory fallback), so a
// household's numbers survive a reload and never leave the browser.
//
//   #/               dashboard
//   #/transactions   the ledger
//   #/planner        the budget planner
//   #/guide          the 50/30/20 guide
//
// window.__shotReady is false while a page renders and true once it
// is on screen, so a screenshot script knows when to capture.

import { CATEGORIES, TRANSACTIONS, formatRp, spentByCategory } from './data.js';
import { dashboard, transactions, planner, guide, missing } from './views.js';

const app = document.getElementById('app');
const nav = document.querySelectorAll('header nav a');
const KEY = 'homeledger-v1';

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (saved && Array.isArray(saved.transactions) && saved.budgets) return saved;
  } catch {
    // A browser that refuses storage still gets a working site.
  }
  const budgets = {};
  for (const c of CATEGORIES) budgets[c.id] = c.budget;
  return { transactions: TRANSACTIONS.map((t) => ({ ...t })), budgets };
}

function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // In-memory only, then.
  }
}

const state = loadState();
let nextId = Math.max(...state.transactions.map((t) => t.id), 0) + 1;

const ROUTES = { '': dashboard, transactions, planner, guide };

function wire() {
  const addForm = document.getElementById('add-form');
  if (addForm) {
    addForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(addForm);
      state.transactions.push({
        id: nextId++,
        date: String(data.get('date')),
        name: String(data.get('name')).trim(),
        category: String(data.get('category')),
        amount: Math.round(Number(data.get('amount'))),
      });
      saveState(state);
      render();
    });
  }

  const filter = document.getElementById('filter-category');
  if (filter) {
    filter.addEventListener('change', () => {
      for (const row of document.querySelectorAll('#ledger-table tbody tr')) {
        row.style.display = !filter.value || row.dataset.category === filter.value ? '' : 'none';
      }
    });
  }

  for (const btn of document.querySelectorAll('button.delete')) {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      state.transactions = state.transactions.filter((t) => t.id !== id);
      saveState(state);
      render();
    });
  }

  const budgetForm = document.getElementById('budget-form');
  if (budgetForm) {
    const updateTotal = () => {
      let total = 0;
      for (const c of CATEGORIES) {
        const input = budgetForm.elements[`budget-${c.id}`];
        total += Math.max(0, Math.round(Number(input.value)) || 0);
      }
      const income = 12500000;
      const over = total - income;
      document.getElementById('plan-total').textContent = formatRp(total);
      const overEl = document.getElementById('plan-over');
      overEl.textContent = over > 0 ? `${formatRp(over)} over income` : `${formatRp(-over)} unplanned`;
      overEl.className = over > 0 ? 'neg' : '';
    };
    for (const input of budgetForm.querySelectorAll('input[type="number"]')) {
      input.addEventListener('input', updateTotal);
    }
    budgetForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      for (const c of CATEGORIES) {
        state.budgets[c.id] = Math.max(0, Math.round(Number(budgetForm.elements[`budget-${c.id}`].value)) || 0);
      }
      saveState(state);
      render();
    });
    document.getElementById('reset-plan').addEventListener('click', () => {
      for (const c of CATEGORIES) state.budgets[c.id] = c.budget;
      saveState(state);
      render();
    });
  }
}

function render() {
  window.__shotReady = false;
  const route = location.hash.replace(/^#\/?/, '').split('/')[0];
  const view = ROUTES[route] ?? missing;
  document.title = `${route ? route[0].toUpperCase() + route.slice(1) : 'Dashboard'} | HomeLedger — a household budget that adds up`;
  app.innerHTML = view(state);
  for (const a of nav) a.setAttribute('aria-current', a.dataset.route === route ? 'page' : 'false');
  wire();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
