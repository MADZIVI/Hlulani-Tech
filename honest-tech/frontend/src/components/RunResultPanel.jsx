const statusColor = {
  ok: "var(--ht-signal)",
  success: "var(--ht-signal)",
  skipped: "var(--ht-text-faint)",
  error: "var(--ht-error)",
  running: "var(--ht-info)",
};

export default function RunResultPanel({ result, onClose }) {
  if (!result) return null;
  const { toolName, dryRun, data, error } = result;
  const steps = data?.result?.steps || [];

  return (
    <div
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        width: 420,
        maxHeight: "70vh",
        overflowY: "auto",
        background: "var(--ht-panel-raised)",
        border: "1px solid var(--ht-border)",
        borderRadius: "var(--ht-radius)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "14px 16px",
          borderBottom: "1px solid var(--ht-border-soft)",
        }}
      >
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{toolName}</div>
          {dryRun && (
            <div style={{ fontSize: 11, color: "var(--ht-warn)", marginTop: 2 }}>
              DRY RUN — no changes were made to this machine
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          style={{ background: "transparent", border: "none", color: "var(--ht-text-dim)", cursor: "pointer", fontSize: 16 }}
        >
          ✕
        </button>
      </div>
      <div style={{ padding: 16 }}>
        {error && (
          <div style={{ color: "var(--ht-error)", fontSize: 13, marginBottom: 12 }}>{error}</div>
        )}
        {steps.length === 0 && !error && (
          <div style={{ fontSize: 13, color: "var(--ht-text-dim)" }}>No step data returned.</div>
        )}
        {steps.map((s, i) => (
          <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: i < steps.length - 1 ? "1px solid var(--ht-border-soft)" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor[s.status] || "var(--ht-text-faint)" }} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</span>
            </div>
            <div className="mono" style={{ fontSize: 12, color: "var(--ht-text-dim)", lineHeight: 1.5 }}>
              {s.detail}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
