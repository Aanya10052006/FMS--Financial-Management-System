function polarToCartesian(cx, cy, radius, angleDeg) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad)
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

export default function CircularScore({ value = 0, size = 150, stroke = 12, color = '#2563eb', label = 'Score' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = size / 2 - stroke;
  const center = size / 2;
  const angle = (clamped / 100) * 360;
  const path = describeArc(center, center, radius, 0, Math.max(1, angle));

  return (
    <div className="score-wrap" role="img" aria-label={`${label} ${clamped} out of 100`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <path d={path} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
      </svg>
      <div className="score-center">
        <strong>{clamped}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}
