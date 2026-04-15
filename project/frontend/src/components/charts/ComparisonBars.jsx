export default function ComparisonBars({ items = [] }) {
  const maxValue = Math.max(...items.map((item) => Number(item.value) || 0), 1);

  return (
    <div className="bars-wrap">
      {items.map((item) => {
        const width = Math.max(4, Math.round(((Number(item.value) || 0) / maxValue) * 100));

        return (
          <div className="bars-row" key={item.label}>
            <span>{item.label}</span>
            <div className="bar-track tall">
              <div className="bar-fill" style={{ width: `${width}%`, background: item.color || undefined }} />
            </div>
            <strong>{item.displayValue ?? item.value}</strong>
          </div>
        );
      })}
    </div>
  );
}
