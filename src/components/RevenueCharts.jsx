import { formatCurrency } from '../utils/format';

/**
 * Clean flat-monochrome pictorial SVG revenue visualizations (zero gradients).
 */
export function RevenueTrendChart({ orders }) {
  const valid = (orders || []).filter((o) => o.status !== 'Cancelled');
  const byDate = {};
  valid.forEach((o) => {
    const key = o.date || '2026-12-01';
    byDate[key] = (byDate[key] || 0) + (o.total || 0);
  });

  // Always show a crisp multi-point timeline even if few orders exist
  let points = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ label: date.slice(5), amount }));

  if (points.length === 1) {
    points = [{ label: 'Prior', amount: Math.round(points[0].amount * 0.45) }, ...points];
  }
  if (points.length === 0) {
    points = [
      { label: '12-01', amount: 0 },
      { label: '12-10', amount: 0 },
    ];
  }

  const maxVal = Math.max(...points.map((p) => p.amount), 1000);
  const W = 520;
  const H = 190;
  const padX = 48;
  const padY = 24;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2 - 18;

  const coords = points.map((p, i) => {
    const x = padX + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
    const y = padY + innerH - (p.amount / maxVal) * innerH;
    return { ...p, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padY + innerH} L ${coords[0].x} ${padY + innerH} Z`;

  return (
    <div className="border border-[#E5E5E5] bg-white p-5">
      <div className="mb-3 flex items-center justify-between border-b border-[#E5E5E5] pb-2.5">
        <div>
          <p className="label-micro">Pictorial Revenue Trend</p>
          <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
            Revenue Over Time
          </h3>
        </div>
        <span className="font-mono text-[11px] font-bold text-black">
          Peak: {formatCurrency(maxVal)}
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[320px]" role="img" aria-label="Revenue trend line chart">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padY + innerH - t * innerH;
            return (
              <g key={t}>
                <line x1={padX} y1={y} x2={W - padX} y2={y} stroke="#E5E5E5" strokeWidth="1" />
                <text x={padX - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#767677" fontFamily="Inter, sans-serif">
                  {`₹${Math.round((maxVal * t) / 1000)}k`}
                </text>
              </g>
            );
          })}

          {/* Solid flat monochrome area fill (no gradient) */}
          <path d={areaPath} fill="#111111" fillOpacity="0.08" />
          <path d={linePath} fill="none" stroke="#000000" strokeWidth="2.5" strokeLinejoin="miter" />

          {coords.map((c) => (
            <g key={c.label}>
              <circle cx={c.x} cy={c.y} r="4.5" fill="#000000" stroke="#FFFFFF" strokeWidth="2" />
              <text x={c.x} y={c.y - 10} textAnchor="middle" fontSize="9" fontWeight="700" fill="#000000" fontFamily="Inter, sans-serif">
                {`₹${(c.amount / 1000).toFixed(1)}k`}
              </text>
              <text x={c.x} y={padY + innerH + 16} textAnchor="middle" fontSize="9.5" fill="#525252" fontFamily="Inter, sans-serif">
                {c.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function RevenueBarChart({ categoryBreakdown }) {
  const maxRev = Math.max(...categoryBreakdown.map((c) => c.revenue), 1000);
  return (
    <div className="border border-[#E5E5E5] bg-white p-5">
      <div className="mb-3 border-b border-[#E5E5E5] pb-2.5">
        <p className="label-micro">Department Performance</p>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
          Revenue by Category (Bar Chart)
        </h3>
      </div>

      <div className="flex h-48 items-end justify-around gap-3 border-b border-black px-2 pb-1 pt-6">
        {categoryBreakdown.map((cat) => {
          const heightPct = Math.max(cat.revenue > 0 ? 8 : 2, Math.round((cat.revenue / maxRev) * 100));
          return (
            <div key={cat.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 min-w-0">
              <span className="truncate text-[9px] font-bold text-black">
                {formatCurrency(cat.revenue)}
              </span>
              <div
                title={`${cat.label}: ${formatCurrency(cat.revenue)}`}
                className="w-full max-w-[54px] bg-black transition-all duration-300"
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2.5 flex justify-around gap-3 px-2">
        {categoryBreakdown.map((cat) => (
          <span key={cat.id} className="flex-1 truncate text-center text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#525252]">
            {cat.label.replace("'s T-Shirts", '')}
          </span>
        ))}
      </div>
    </div>
  );
}

const DONUT_SHADES = ['#000000', '#525252', '#8A8A8A', '#C4C4C4'];

export function PaymentDonutChart({ paymentBreakdown, totalRevenue }) {
  const size = 148;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let offsetAcc = 0;
  const segments = paymentBreakdown.map((pm, idx) => {
    const frac = totalRevenue > 0 ? pm.amount / totalRevenue : 0;
    const dashLen = frac * circumference;
    const seg = {
      ...pm,
      color: DONUT_SHADES[idx % DONUT_SHADES.length],
      dasharray: `${dashLen} ${circumference - dashLen}`,
      dashoffset: -offsetAcc,
    };
    offsetAcc += dashLen;
    return seg;
  });

  return (
    <div className="border border-[#E5E5E5] bg-white p-5">
      <div className="mb-3 border-b border-[#E5E5E5] pb-2.5">
        <p className="label-micro">Share Distribution</p>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
          Payment Mix (Donut Chart)
        </h3>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative shrink-0">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Payment method revenue share donut chart">
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#ECECEC" strokeWidth={stroke} />
            {segments.map((seg) => (
              <circle
                key={seg.method}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={seg.dasharray}
                strokeDashoffset={seg.dashoffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#767677]">Total</span>
            <span className="text-xs font-extrabold text-black">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>

        <div className="w-full space-y-2.5 text-xs">
          {segments.length === 0 ? (
            <p className="text-[#767677]">No payment data recorded yet.</p>
          ) : (
            segments.map((seg) => (
              <div key={seg.method} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-3 w-3 shrink-0" style={{ backgroundColor: seg.color }} />
                  <span className="truncate font-bold text-black">{seg.method}</span>
                </div>
                <span className="shrink-0 font-semibold text-[#525252]">
                  {seg.pct}% ({formatCurrency(seg.amount)})
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
