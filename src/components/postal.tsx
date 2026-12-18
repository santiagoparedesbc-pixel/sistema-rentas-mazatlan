/**
 * Ilustración de la vista de cada depa mientras no haya fotos reales.
 * Determinística por depa: mismo depa, misma postal.
 */
function trazos(semilla: string, centro: boolean) {
  let h = 0;
  for (const c of semilla) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = (n: number) => ((h = (h * 1103515245 + 12345) >>> 0) % n);
  return {
    sol: 60 + r(180),
    reflejo: r(260),
    edificios: Array.from({ length: 7 }, (_, i) => ({ x: i * 58 - 10 + r(20), w: 40 + r(30), h: 30 + r(centro ? 40 : 90) })),
  };
}

export function Postal({ semilla, color, piso = 8, centro = false, className = "" }: { semilla: string; color: string; piso?: number; centro?: boolean; className?: string }) {
  const { sol, reflejo, edificios } = trazos(semilla, centro);
  const horizonte = centro ? 150 : 118 + Math.min(piso, 18) * 1.5;
  const id = `p${semilla.replace(/\W/g, "")}`;
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Ilustración de la vista (foto de ejemplo)">
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe3c7" />
          <stop offset="1" stopColor="#f6b48a" />
        </linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f86a0" />
          <stop offset="1" stopColor="#0f3d3e" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${id}c)`} />
      <circle cx={sol} cy={horizonte - 18} r="26" fill="#fff4e0" opacity="0.95" />
      {centro ? (
        <g>
          {edificios.map((e, i) => (
            <g key={i}>
              <rect x={e.x} y={horizonte - e.h} width={e.w} height={e.h + 120} fill={["#e9b44c", "#d96c8a", "#7fb3a8", "#f2d6a2", "#c9714a"][i % 5]} />
              <rect x={e.x + e.w / 2 - 6} y={horizonte - e.h + 12} width="12" height="18" rx="6" fill="#0f3d3e" opacity="0.55" />
            </g>
          ))}
        </g>
      ) : (
        <>
          <rect y={horizonte} width="400" height={260 - horizonte} fill={`url(#${id}m)`} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M0 ${horizonte + 14 + i * 16} q 50 -6 100 0 t 100 0 t 100 0 t 100 0`} stroke="#ffffff" strokeOpacity={0.35 - i * 0.07} strokeWidth="2" fill="none" />
          ))}
          <rect x={reflejo} y={horizonte + 4} width="60" height="2" fill="#fff4e0" opacity="0.7" />
          <path d="M0 236 q 100 -14 200 -6 t 200 -4 V260 H0 Z" fill={color} />
        </>
      )}
      <rect x="0" y="0" width="400" height="260" fill="none" stroke="#0f3d3e" strokeOpacity="0.08" />
    </svg>
  );
}
