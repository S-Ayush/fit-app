// series: [{ name, color, dashed, points: [[x, y]] }], band: [[x, low, high]]
export default function Chart({ series = [], band = [], xMax = 12, unit }) {
  const ys = [...series.flatMap(s => s.points.map(p => p[1])), ...band.flatMap(b => [b[1], b[2]])];
  if (!ys.length) return null;
  let min = Math.min(...ys), max = Math.max(...ys);
  if (max - min < 1) { min -= 0.5; max += 0.5; }
  const X = x => 36 + (x / xMax) * 272, Y = y => 10 + ((max - y) / (max - min)) * 120;
  const pts = a => a.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  const round = v => Math.round(v * 10) / 10;
  return (
    <figure>
      <svg viewBox="0 0 320 152" role="img" aria-label={series.map(s => s.name).join(', ') + ' over months, in ' + unit}>
        {[max, (max + min) / 2, min].map(v => (
          <g key={v}><line x1="36" x2="308" y1={Y(v)} y2={Y(v)} className="grid" /><text x="30" y={Y(v) + 3} textAnchor="end">{round(v)}</text></g>
        ))}
        {[0, 3, 6, 9, 12].map(m => <text key={m} x={X(m * xMax / 12)} y="147" textAnchor="middle">{round(m * xMax / 12)}m</text>)}
        {band.length > 1 && <polygon className="band" points={pts([...band.map(b => [b[0], b[2]]), ...band.map(b => [b[0], b[1]]).reverse()])} />}
        {series.map(s => (
          <g key={s.name} style={{ color: s.color }}>
            <polyline points={pts(s.points)} strokeDasharray={s.dashed ? '5 4' : undefined} />
            {s.points.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="2.5"><title>{`Month ${round(x)}: ${round(y)} ${unit}`}</title></circle>)}
          </g>
        ))}
      </svg>
      <figcaption>{series.map(s => <span key={s.name} style={{ color: s.color }}>● {s.name} </span>)}{band.length > 1 && <span>▒ example range</span>}</figcaption>
    </figure>
  );
}
