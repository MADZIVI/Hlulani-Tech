export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1.1fr 1fr",
        background: "var(--ht-bg)",
      }}
    >
      {/* Left: brand panel */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px",
          borderRight: "1px solid var(--ht-border-soft)",
          position: "relative",
          overflow: "hidden",
        }}
        className="ht-auth-brand"
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark />
          <span style={{ fontFamily: "var(--ht-font-display)", fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em" }}>
            Honest Tech
          </span>
        </div>

        <div>
          <div style={{ fontFamily: "var(--ht-font-mono)", fontSize: 12, color: "var(--ht-signal)", letterSpacing: "0.08em", marginBottom: 14 }}>
            SYSTEM DIAGNOSTIC &amp; OPTIMIZATION PLATFORM
          </div>
          <h1 style={{ fontFamily: "var(--ht-font-display)", fontSize: 40, lineHeight: 1.15, margin: "0 0 16px", maxWidth: 460 }}>
            Straight answers about what's actually slowing your machine down.
          </h1>
          <p style={{ color: "var(--ht-text-dim)", maxWidth: 420, lineHeight: 1.6, margin: 0 }}>
            Eleven focused tools, one honest read-out. Nothing runs on your system
            without a clear report of what changed.
          </p>
          <PulseGraphic />
        </div>

        <div style={{ fontFamily: "var(--ht-font-mono)", fontSize: 11, color: "var(--ht-text-faint)" }}>
          v1.0 · admin dashboard · CRUD-managed users &amp; logs
        </div>
      </div>

      {/* Right: form panel */}
      <div style={{ display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 380 }}>
          <h2 style={{ fontFamily: "var(--ht-font-display)", fontSize: 26, margin: "0 0 6px" }}>{title}</h2>
          <p style={{ color: "var(--ht-text-dim)", margin: "0 0 28px", fontSize: 14 }}>{subtitle}</p>
          {children}
          {footer && <div style={{ marginTop: 22, fontSize: 14, color: "var(--ht-text-dim)" }}>{footer}</div>}
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .ht-auth-brand { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export function LogoMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect x="1" y="1" width="30" height="30" rx="8" stroke="var(--ht-signal)" strokeWidth="1.5" />
      <path d="M8 20 L12 20 L14 12 L18 24 L20 16 L24 16" stroke="var(--ht-signal)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PulseGraphic() {
  return (
    <svg width="100%" height="72" viewBox="0 0 460 72" style={{ marginTop: 28 }}>
      <line x1="0" y1="36" x2="460" y2="36" stroke="var(--ht-border-soft)" strokeWidth="1" />
      <path
        d="M0 36 L110 36 L128 12 L146 60 L164 20 L182 36 L460 36"
        fill="none"
        stroke="var(--ht-signal)"
        strokeWidth="1.6"
        strokeDasharray="6 4"
        style={{ animation: "ht-scan 3s linear infinite" }}
      />
      <circle cx="146" cy="60" r="3" fill="var(--ht-signal)" style={{ animation: "ht-pulse 2s ease-in-out infinite" }} />
    </svg>
  );
}
