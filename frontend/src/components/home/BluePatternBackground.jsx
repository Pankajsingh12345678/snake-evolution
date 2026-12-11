'use client';

const PATTERN_SVG = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <g fill="#ffffff" fill-opacity="0.065">
    <circle cx="28" cy="28" r="14"/>
    <circle cx="23" cy="25" r="2.2" fill="#0d6efd" fill-opacity="0.25"/>
    <circle cx="33" cy="25" r="2.2" fill="#0d6efd" fill-opacity="0.25"/>
    <path d="M82 22 L92 16 L96 28 L86 34 Z"/>
    <polygon points="30,80 35,90 46,91 38,99 40,110 30,104 20,110 22,99 14,91 25,90"/>
    <circle cx="90" cy="88" r="12"/>
  </g>
</svg>
`);

export default function BluePatternBackground({ children }) {
  return (
    <div
      className="relative min-h-screen w-full overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, #249bff 0%, #0d6efd 52%, #0747b8 100%)',
      }}
    >
      {/* Subtle diagonal top highlight rays */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background:
            'repeating-linear-gradient(125deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 45px, transparent 45px, transparent 130px)',
        }}
      />

      {/* Repeated casual arcade pattern */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${PATTERN_SVG}")`,
          backgroundSize: '120px 120px',
        }}
      />

      <div className="relative z-10 flex min-h-screen w-full flex-col justify-between p-3 sm:p-5">
        {children}
      </div>
    </div>
  );
}
