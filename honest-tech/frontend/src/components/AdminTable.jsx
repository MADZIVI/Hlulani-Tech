export function Table({ columns, rows, renderActions }) {
  return (
    <div style={{ border: "1px solid var(--ht-border-soft)", borderRadius: "var(--ht-radius)", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "var(--ht-panel)" }}>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: "left",
                  padding: "12px 16px",
                  fontSize: 12,
                  color: "var(--ht-text-dim)",
                  fontWeight: 600,
                  letterSpacing: "0.03em",
                  borderBottom: "1px solid var(--ht-border-soft)",
                }}
              >
                {c.label}
              </th>
            ))}
            {renderActions && (
              <th style={{ padding: "12px 16px", borderBottom: "1px solid var(--ht-border-soft)" }} />
            )}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} style={{ padding: 24, textAlign: "center", color: "var(--ht-text-faint)", fontSize: 13 }}>
                No records yet.
              </td>
            </tr>
          )}
          {rows.map((row, i) => (
            <tr key={row.id || i} style={{ borderBottom: "1px solid var(--ht-border-soft)" }}>
              {columns.map((c) => (
                <td key={c.key} style={{ padding: "12px 16px", fontSize: 13.5, color: "var(--ht-text)" }}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
              {renderActions && <td style={{ padding: "12px 16px", textAlign: "right" }}>{renderActions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(4,6,8,0.6)",
        display: "grid",
        placeItems: "center",
        zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          background: "var(--ht-panel-raised)",
          border: "1px solid var(--ht-border)",
          borderRadius: "var(--ht-radius)",
          padding: 22,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, fontFamily: "var(--ht-font-display)", fontSize: 17 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "var(--ht-text-dim)", cursor: "pointer", fontSize: 16 }}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function IconButton({ children, ...props }) {
  return (
    <button
      {...props}
      style={{
        background: "transparent",
        border: "1px solid var(--ht-border)",
        borderRadius: "var(--ht-radius-sm)",
        color: "var(--ht-text-dim)",
        fontSize: 12,
        padding: "6px 10px",
        cursor: "pointer",
        marginLeft: 6,
      }}
    >
      {children}
    </button>
  );
}
