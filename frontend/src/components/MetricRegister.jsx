import { formatNumber } from '../utils/format';

/**
 * One register holding every headline figure: a single anchored total followed by
 * supporting counts separated by rules, rather than a grid of equal cards.
 */
const MetricRegister = ({ anchor, items = [] }) => (
  <section
    className="mt-4 flex flex-col overflow-hidden rounded-[10px] border border-line bg-surface md:flex-row"
    aria-label="Centre totals"
  >
    {anchor && (
      <div className="flex flex-col justify-between gap-2 p-4 md:h-28 md:w-60 md:flex-none">
        <p className="text-[11.5px] font-medium text-muted">{anchor.label}</p>
        <p className="text-[40px] font-bold leading-none tracking-[-0.035em] tabular-nums text-ink">
          {formatNumber(anchor.value)}
        </p>
        {anchor.note && <p className="text-[11px] text-faint">{anchor.note}</p>}
      </div>
    )}

    {items.map((item) => (
      <div
        key={item.label}
        className="flex flex-1 flex-col justify-between gap-2 border-t border-line-soft p-4 md:h-28 md:border-l md:border-t-0"
      >
        <p className="text-[11px] font-medium leading-snug text-muted">{item.label}</p>
        <p
          className={`text-[21px] font-semibold leading-none tracking-[-0.015em] tabular-nums ${
            item.warn ? 'text-ochre' : 'text-ink'
          }`}
        >
          {formatNumber(item.value)}
        </p>
        {item.note && <p className="text-[11px] text-faint">{item.note}</p>}
      </div>
    ))}
  </section>
);

export default MetricRegister;
