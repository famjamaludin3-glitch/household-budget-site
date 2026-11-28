// HomeLedger's pages: a dashboard, a transactions ledger, a budget
// planner and a short guide. Each route is a real page, and every
// control on it works: the form adds a transaction, the filters filter,
// the planner's inputs move the totals. The router in main.js swaps
// these in and wires them up.

import { HOUSEHOLD, CATEGORIES, RULE_503020, RULE_COMPARISON, formatRp, spentByCategory } from './data.js';
import { donut, hbars } from './charts.js';

function sectionHead(kicker, title, intro) {
  return `<p class="kicker">${kicker}</p><h1>${title}</h1><p class="intro">${intro}</p>`;
}

function footer() {
  return `<footer><p><strong>HomeLedger</strong> keeps your numbers on your own device: nothing you type leaves this browser. The example household is the Rahmawans of East Jakarta, November 2026 — replace their numbers with yours and the whole site follows.</p></footer>`;
}

function categoryName(id) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

function totals(state) {
  const spent = spentByCategory(state.transactions);
  const spentTotal = state.transactions.reduce((s, t) => s + t.amount, 0);
  const budgetTotal = CATEGORIES.reduce((s, c) => s + state.budgets[c.id], 0);
  return { spent, spentTotal, budgetTotal, remaining: HOUSEHOLD.income - spentTotal };
}

function cards(state) {
  const t = totals(state);
  const saved = t.spent.savings ?? 0;
  return `<div class="cards">
    <article class="card"><p class="card-label">Income, ${HOUSEHOLD.month}</p><p class="card-value">${formatRp(HOUSEHOLD.income)}</p><p class="card-note">Combined take-home pay</p></article>
    <article class="card"><p class="card-label">Spent so far</p><p class="card-value">${formatRp(t.spentTotal)}</p><p class="card-note">${state.transactions.length} transactions recorded</p></article>
    <article class="card"><p class="card-label">Still in the account</p><p class="card-value ${t.remaining < 0 ? 'neg' : ''}">${formatRp(t.remaining)}</p><p class="card-note">${t.remaining < 0 ? 'Over income — time to trim a category.' : 'Left to spend or save before month end.'}</p></article>
    <article class="card"><p class="card-label">Saved this month</p><p class="card-value">${formatRp(saved)}</p><p class="card-note">${Math.round((saved / HOUSEHOLD.income) * 100)}% of income — the 50/30/20 rule asks for 20%.</p></article>
  </div>`;
}

function budgetBars(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => {
    const spent = t.spent[c.id] ?? 0;
    const budget = state.budgets[c.id];
    const pct = Math.round((spent / budget) * 100);
    return { name: c.name, value: spent, max: budget, color: c.color, label: `${formatRp(spent)} of ${formatRp(budget)} · ${pct}%` };
  });
  return `<section class="figure"><h2>Budget against spending</h2><div class="chart">${hbars(rows)}</div><p class="source">Food is over budget by ${formatRp((t.spent.food ?? 0) - state.budgets.food)} — the market shops ran long this month. Everything else is inside its budget.</p></section>`;
}

export function dashboard(state) {
  const t = totals(state);
  const parts = CATEGORIES.filter((c) => (t.spent[c.id] ?? 0) > 0).map((c) => ({
    name: c.name,
    value: t.spent[c.id],
    color: c.color,
  }));
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    sectionHead(
      `${HOUSEHOLD.name} · ${HOUSEHOLD.place}`,
      `November 2026: ${formatRp(t.remaining)} left`,
      'A household budget that adds up: income in, every rupiah given a job, and the month’s spending against the plan — live, from the ledger below.',
    ) +
    cards(state) +
    `<section class="figure"><h2>Where the money went</h2>${donut(parts)}<p class="source">Shares of ${formatRp(t.spentTotal)} spent so far in November 2026.</p></section>` +
    budgetBars(state) +
    `<section class="figure"><h2>Latest spending</h2><table class="ledger"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th></tr></thead><tbody>${recent
      .map((tr) => `<tr><td>${tr.date}</td><td>${tr.name}</td><td>${categoryName(tr.category)}</td><td>${formatRp(tr.amount)}</td></tr>`)
      .join('')}</tbody></table><p><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p></section>` +
    footer()
  );
}

export function transactions(state) {
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  const rows = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (tr) =>
        `<tr data-category="${tr.category}"><td>${tr.date}</td><td>${tr.name}</td><td>${categoryName(tr.category)}</td><td>${formatRp(tr.amount)}</td><td><button class="delete" data-id="${tr.id}" type="button">Delete</button></td></tr>`,
    )
    .join('');
  return (
    sectionHead(
      'Ledger',
      'Every rupiah, in one list',
      'Add what you spend as you spend it. The totals on the dashboard and the planner move with every entry — nothing here is a picture of a budget, it is the budget.',
    ) +
    `<section class="figure"><h2>Add a transaction</h2><form id="add-form">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>What <input type="text" name="name" placeholder="e.g. Weekly market shop" required></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="250000" required></label>
      <button type="submit">Add to the ledger</button>
    </form></section>` +
    `<section class="figure"><h2>November 2026 — ${state.transactions.length} transactions</h2>
      <p class="hint"><label>Show only <select id="filter-category"><option value="">All categories</option>${options}</select></label></p>
      <table class="ledger" id="ledger-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      <p class="source">Total spent: <strong id="ledger-total">${formatRp(totals(state).spentTotal)}</strong>. Deleting a transaction takes it out of every total at once.</p></section>` +
    footer()
  );
}

export function planner(state) {
  const t = totals(state);
  const inputs = CATEGORIES.map(
    (c) =>
      `<label class="budget-row"><span>${c.name}</span><input type="number" name="budget-${c.id}" value="${state.budgets[c.id]}" min="0" step="50000"><span class="budget-note">${formatRp(t.spent[c.id] ?? 0)} spent</span></label>`,
  ).join('');
  const over = t.budgetTotal - HOUSEHOLD.income;
  const ruleRows = RULE_COMPARISON.map((r) => ({ name: r.name, value: r.actual, max: 100, color: r.actual > r.rule ? '#b4552d' : '#2e6f73', label: `${r.actual}% vs the rule’s ${r.rule}%` }));
  return (
    sectionHead(
      'Planner',
      'Give every rupiah a job before the month begins',
      'Set a budget for each category. The plan must add up to no more than the household’s income — if it runs over, the site says so and by how much.',
    ) +
    `<section class="figure"><h2>Monthly budgets</h2><form id="budget-form">${inputs}
      <p class="plan-total">Planned: <strong id="plan-total">${formatRp(t.budgetTotal)}</strong> of ${formatRp(HOUSEHOLD.income)} income — <strong id="plan-over" class="${over > 0 ? 'neg' : ''}">${over > 0 ? formatRp(over) + ' over income' : formatRp(-over) + ' unplanned'}</strong></p>
      <p><button type="submit">Save the plan</button> <button type="button" id="reset-plan">Reset to the example</button></p></form></section>` +
    budgetBars(state) +
    `<section class="figure"><h2>The example household against the 50/30/20 rule</h2><div class="chart">${hbars(ruleRows)}</div>
      <p class="source">Needs run at 79.2% because school fees are a need, not a want — the rule bends for families with children in school. The fix is not to starve the wants (already 6.4%) but to grow income or cut the biggest need: housing.</p></section>` +
    footer()
  );
}

export function guide() {
  const rule = RULE_503020.map(
    (r) =>
      `<article class="card"><p class="card-label">${r.share}%</p><p class="card-value">${r.name}</p><p class="card-note">${r.note}</p></article>`,
  ).join('');
  return (
    sectionHead(
      'Guide',
      'The 50/30/20 rule, in plain language',
      'Split take-home pay three ways: half for needs, three tenths for wants, two tenths for savings and extra debt payments. It is a starting point, not a law — a household with school fees or high rent bends it, and the planner shows by how much.',
    ) +
    `<div class="cards">${rule}</div>` +
    `<section class="figure"><h2>Five habits that make it stick</h2><ol class="tips">
      <li><strong>Pay yourself first.</strong> Move the savings out on payday, before the month spends it for you. The example household moves Rp 1,800,000 on the 24th — late is better than never, payday is better than late.</li>
      <li><strong>Track for one month, honestly.</strong> Write down everything, even the Rp 15,000 coffee. Most households find 10–15% they did not know they spent.</li>
      <li><strong>One category at a time.</strong> Food ran Rp 300,000 over this month for the Rahmawans. Fixing one leak beats re-planning the whole budget.</li>
      <li><strong>Keep a Rp 500,000 buffer.</strong> A month with no surprise is a lucky month, not a normal one. The buffer is what keeps a flat tyre from becoming debt.</li>
      <li><strong>Review on the 1st.</strong> Ten minutes, once a month: what went over, what went under, and one change for next month.</li>
    </ol></section>` +
    `<section class="figure"><h2>What counts as a need?</h2><p class="prose">Rent, basic groceries, transport to work, utilities, insurance, minimum loan payments — and, for a family, school fees. A need is something the household cannot stop paying without losing the roof, the job or the children’s schooling. Everything else is a want, however much it feels like a need on a bad day.</p></section>` +
    footer()
  );
}

export function missing() {
  return `<p class="kicker">HomeLedger</p><h1>Page not found</h1><p class="intro">That page isn’t in the ledger. <a href="#/">Back to the dashboard</a>.</p>`;
}
