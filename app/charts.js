// Charts for HomeLedger: a donut of where the money goes and
// horizontal bars of budget against spending. Small SVG, drawn from
// the numbers in data.js. No library, no network.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

/** A donut: parts: [{name, value, color}]. */
export function donut(parts) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const r = 82;
  const inner = 54;
  let angle = -Math.PI / 2;
  const arcs = parts
    .map((p) => {
      const frac = p.value / total;
      const a0 = angle;
      const a1 = angle + frac * Math.PI * 2;
      angle = a1;
      const large = frac > 0.5 ? 1 : 0;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const xi1 = cx + inner * Math.cos(a1);
      const yi1 = cy + inner * Math.sin(a1);
      const xi0 = cx + inner * Math.cos(a0);
      const yi0 = cy + inner * Math.sin(a0);
      if (frac <= 0) return '';
      return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"><title>${esc(p.name)}: ${Math.round(frac * 100)}%</title></path>`;
    })
    .join('');
  const totalLabel = (total / 1000000).toFixed(1) + 'M';
  const legend = parts
    .map(
      (p) =>
        `<li><span class="swatch" style="background:${p.color}"></span>${esc(p.name)} <strong>${Math.round((p.value / total) * 100)}%</strong></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 220 220" role="img" aria-label="Spending by category">${arcs}<text x="110" y="104" class="donut-centre" text-anchor="middle">Spent</text><text x="110" y="128" class="donut-total" text-anchor="middle">${totalLabel}</text></svg><ul class="legend">${legend}</ul></div>`;
}

/** Horizontal bars: rows: [{name, value, max, color, label}]. */
export function hbars(rows) {
  const max = Math.max(...rows.map((r) => r.max), 1);
  const rowH = 40;
  const height = rows.length * rowH + 8;
  const labelW = 150;
  const trackW = 640 - labelW - 130;
  const bars = rows
    .map((r, i) => {
      const y = 4 + i * rowH;
      const w = Math.max((r.value / max) * trackW, 2);
      const over = r.value > r.max;
      return (
        `<text x="0" y="${y + 20}" class="hbar-label">${esc(r.name)}</text>` +
        `<rect x="${labelW}" y="${y + 4}" width="${trackW.toFixed(1)}" height="18" rx="4" class="track"/>` +
        `<rect x="${labelW}" y="${y + 4}" width="${w.toFixed(1)}" height="18" rx="4" fill="${r.color}" class="${over ? 'over' : ''}"/>` +
        `<text x="${labelW + trackW + 10}" y="${y + 20}" class="bar-label">${r.label}</text>`
      );
    })
    .join('');
  return `<svg viewBox="0 0 640 ${height}" role="img" aria-label="Budget against spending">${bars}</svg>`;
}
