export default function ToolCard({ tool, onRun, running }) {
  return (
    <div
      style={{
        border: "1px solid var(--ht-border-soft)",
        background: "var(--ht-panel)",
        borderRadius: "var(--ht-radius)",
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ht-text-faint)" }}>
          TOOL {String(tool.id).padStart(2, "0")}
        </span>
        {tool.advanced && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--ht-warn)",
              border: "1px solid rgba(245, 166, 35, 0.4)",
              borderRadius: 4,
              padding: "2px 6px",
            }}
          >
            ADVANCED
          </span>
        )}
      </div>
      <div>
        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontFamily: "var(--ht-font-display)" }}>{tool.name}</h3>
        <p style={{ margin: 0, fontSize: 13, color: "var(--ht-text-dim)", lineHeight: 1.5 }}>{tool.description}</p>
      </div>
      <button
        onClick={() => onRun(tool)}
        disabled={running}
        style={{
          marginTop: "auto",
          padding: "9px 12px",
          borderRadius: "var(--ht-radius-sm)",
          border: tool.id === 11 ? "1px solid var(--ht-error)" : "1px solid var(--ht-border)",
          background: "transparent",
          color: tool.id === 11 ? "var(--ht-error)" : "var(--ht-text)",
          fontSize: 13,
          fontWeight: 600,
          cursor: running ? "not-allowed" : "pointer",
          opacity: running ? 0.6 : 1,
        }}
      >
        {running ? "Running…" : tool.id === 11 ? "Exit session" : tool.id === 10 ? "View status" : "Run tool"}
      </button>
    </div>
  );
}
