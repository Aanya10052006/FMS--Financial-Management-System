function toPath(points, width, height, max) {
  if (!points.length) return '';

  return points
    .map((point, index) => {
      const x = points.length <= 1 ? 0 : (index / (points.length - 1)) * width;
      const y = height - ((Number(point.value) || 0) / max) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

export default function LineGrowthChart({ points = [], width = 520, height = 180, color = '#2563eb' }) {
  const max = Math.max(...points.map((point) => Number(point.value) || 0), 1);
  const path = toPath(points, width, height, max);

  return (
    <div className="line-chart-wrap">
      <svg width="100%" viewBox={`0 0 ${width} ${height + 26}`} preserveAspectRatio="none">
        <path d={`M 0 ${height} L ${width} ${height}`} stroke="#dbe4f3" strokeWidth="1" />
        <path d={path} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="line-chart-labels">
        {points.map((point, index) => (
          <span key={`${point.label}-${index}`}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}
