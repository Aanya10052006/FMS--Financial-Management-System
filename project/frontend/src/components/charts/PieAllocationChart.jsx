export default function PieAllocationChart({ title = 'Allocation', data = [] }) {
  const filtered = data.filter((item) => Number(item.value) > 0);
  const total = filtered.reduce((sum, item) => sum + Number(item.value), 0) || 1;

  let current = 0;
  const stops = filtered
    .map((item) => {
      const value = Number(item.value) || 0;
      const start = current;
      current += (value / total) * 100;
      return `${item.color} ${start}% ${current}%`;
    })
    .join(', ');

  return (
    <div className="pie-block">
      <div className="pie-visual" style={{ background: `conic-gradient(${stops || '#cbd5e1 0% 100%'})` }}>
        <div className="pie-hole">
          <span>{title}</span>
        </div>
      </div>
      <div className="pie-legend">
        {filtered.map((item) => (
          <div className="pie-legend-row" key={item.label}>
            <i style={{ background: item.color }} />
            <span>{item.label}</span>
            <strong>{Math.round((Number(item.value) || 0) * 10) / 10}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
