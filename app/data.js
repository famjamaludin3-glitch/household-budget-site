// HomeLedger's data: one example household, the Rahmawans of Jakarta,
// whose budget is the site's worked example. Every figure is a real
// rupiah amount for November 2026; the budget adds up exactly to the
// household's income, and the site's tools let a visitor replace it
// with their own numbers.
//
// The household: two working parents, two school-age children, renting
// a house in East Jakarta. Income: Rp 12,500,000 a month combined.

export const HOUSEHOLD = {
  name: 'The Rahmawan household',
  place: 'East Jakarta, Indonesia',
  month: 'November 2026',
  members: '2 adults, 2 children (ages 9 and 12)',
  income: 12500000,
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e6f73', budget: 3000000 },
  { id: 'food', name: 'Food & groceries', color: '#b4552d', budget: 2800000 },
  { id: 'school', name: 'School & kids', color: '#c99a2e', budget: 1500000 },
  { id: 'transport', name: 'Transport', color: '#4a6fa5', budget: 1200000 },
  { id: 'utilities', name: 'Utilities & phone', color: '#7a5c9e', budget: 900000 },
  { id: 'fun', name: 'Fun & eating out', color: '#3d8b5f', budget: 800000 },
  { id: 'health', name: 'Health', color: '#a03d5a', budget: 500000 },
  { id: 'savings', name: 'Savings', color: '#123240', budget: 1800000 },
];

/** November's spending so far, in rupiah. */
export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', name: 'Monthly rent', category: 'housing', amount: 3000000 },
  { id: 2, date: '2026-11-02', name: 'Weekly market shop', category: 'food', amount: 685000 },
  { id: 3, date: '2026-11-03', name: 'School fees, November', category: 'school', amount: 1250000 },
  { id: 4, date: '2026-11-04', name: 'Petrol, motorbike', category: 'transport', amount: 120000 },
  { id: 5, date: '2026-11-05', name: 'Electricity bill', category: 'utilities', amount: 412000 },
  { id: 6, date: '2026-11-07', name: 'Weekly market shop', category: 'food', amount: 590000 },
  { id: 7, date: '2026-11-08', name: 'Family lunch out', category: 'fun', amount: 235000 },
  { id: 8, date: '2026-11-09', name: 'Phone credit, both phones', category: 'utilities', amount: 150000 },
  { id: 9, date: '2026-11-10', name: 'Bus & ride-hailing', category: 'transport', amount: 285000 },
  { id: 10, date: '2026-11-12', name: 'Weekly market shop', category: 'food', amount: 640000 },
  { id: 11, date: '2026-11-13', name: 'Dentist check-up', category: 'health', amount: 350000 },
  { id: 12, date: '2026-11-14', name: 'Cinema, family of four', category: 'fun', amount: 180000 },
  { id: 13, date: '2026-11-15', name: 'Water bill', category: 'utilities', amount: 165000 },
  { id: 14, date: '2026-11-17', name: 'Weekly market shop', category: 'food', amount: 610000 },
  { id: 15, date: '2026-11-19', name: 'School books & uniform', category: 'school', amount: 275000 },
  { id: 16, date: '2026-11-20', name: 'Petrol, motorbike', category: 'transport', amount: 130000 },
  { id: 17, date: '2026-11-22', name: 'Weekly market shop', category: 'food', amount: 575000 },
  { id: 18, date: '2026-11-24', name: 'Savings deposit', category: 'savings', amount: 1800000 },
  { id: 19, date: '2026-11-25', name: 'Vitamins & pharmacy', category: 'health', amount: 145000 },
  { id: 20, date: '2026-11-26', name: 'Birthday dinner', category: 'fun', amount: 320000 },
];

/** The 50/30/20 rule, as shares of take-home pay. */
export const RULE_503020 = [
  { name: 'Needs', share: 50, note: 'Housing, food, transport, utilities, insurance, minimum loan payments' },
  { name: 'Wants', share: 30, note: 'Eating out, streaming, holidays, new clothes, hobbies' },
  { name: 'Savings & extra debt', share: 20, note: 'Emergency fund, retirement, paying debt down faster' },
];

/** What the example household budgets, against the rule. Needs here
 * counts housing, food, school, transport, utilities and health:
 * Rp 9,900,000 of Rp 12,500,000, or 79.2%. */
export const RULE_COMPARISON = [
  { name: 'Needs', rule: 50, actual: 79.2 },
  { name: 'Wants', rule: 30, actual: 6.4 },
  { name: 'Savings', rule: 20, actual: 14.4 },
];

export function formatRp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('en-US');
}

export function spentByCategory(transactions) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.id] = 0;
  for (const t of transactions) spent[t.category] = (spent[t.category] ?? 0) + t.amount;
  return spent;
}
