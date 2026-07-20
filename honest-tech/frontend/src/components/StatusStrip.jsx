function Metric({ label, percent, sub }) {
  const color = percent == null ? "var(--ht-text-faint)" : percent > 85 ? "var(--ht-error)" : percent > 65 ? "var(--ht-warn)" : "var(--ht-signal)";
  return (
    <div style={{ flex: 1, padding: "16px 18px", borderRight: "1px solid var(--ht-border-soft)" }}>
      <div style={{ fontSize: 12, color: "var(--ht-text-dim)", marginBottom: 8, letterSpacing: "0.04em" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span className="mono" style={{ fontSize: 26, fontWeight: 600, color }}>
          {percent == null ? "—" : `${Math.round(percent)}%`}
        </span>
        {sub && <span style={{ fontSize: 12, color: "var(--ht-text-faint)" }}>{sub}</span>}
      </div>
      <div style={{ marginTop: 10, height: 4, background: "var(--ht-border-soft)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${percent ?? 0}%`, height: "100%", background: color, transition: "width 400ms ease" }} />
      </div>
    </div>
  );
}

export default function StatusStrip({ snapshot, loading }) {
  const cpu = snapshot?.cpu?.percent;
  const mem = snapshot?.memory?.percent;
  const disk = snapshot?.disk?.percent;

  return (
    <div
      style={{
        display: "flex",
        border: "1px solid var(--ht-border-soft)",
        borderRadius: "var(--ht-radius)",
        background: "var(--ht-panel)",
        overflow: "hidden",
        marginBottom: 28,
      }}
    >
      <Metric label="CPU LOAD" percent={loading ? null : cpu} />
      <Metric label="MEMORY" percent={loading ? null : mem} />
      <Metric
        label="DISK"
        percent={loading ? null : disk}
        sub={snapshot?.disk ? undefined : undefined}
      />
      <div style={{ flex: 1, padding: "16px 18px" }}>
        <div style={{ fontSize: 12, color: "var(--ht-text-dim)", marginBottom: 8 }}>PLATFORM</div>
        <div className="mono" style={{ fontSize: 13, color: "var(--ht-text)", lineHeight: 1.5 }}>
          {loading ? "reading…" : snapshot?.platform || "unknown"}
        </div>
      </div>
    </div>
  );
}
