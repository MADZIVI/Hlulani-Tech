export function Field({ label, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span style={{ display: "block", fontSize: 13, color: "var(--ht-text-dim)", marginBottom: 6 }}>{label}</span>
      <input
        {...props}
        style={{
          width: "100%",
          padding: "11px 13px",
          background: "var(--ht-panel)",
          border: "1px solid var(--ht-border)",
          borderRadius: "var(--ht-radius-sm)",
          color: "var(--ht-text)",
          fontSize: 14,
          fontFamily: "var(--ht-font-body)",
          outline: "none",
          transition: "border-color 120ms ease",
        }}
        onFocus={(e) => (e.target.style.borderColor = "var(--ht-signal)")}
        onBlur={(e) => (e.target.style.borderColor = "var(--ht-border)")}
      />
    </label>
  );
}

export function Button({ children, variant = "primary", full = true, ...props }) {
  const styles = {
    primary: { background: "var(--ht-signal)", color: "#04211d", border: "1px solid var(--ht-signal)" },
    ghost: { background: "transparent", color: "var(--ht-text)", border: "1px solid var(--ht-border)" },
    danger: { background: "transparent", color: "var(--ht-error)", border: "1px solid var(--ht-error)" },
  };
  return (
    <button
      {...props}
      style={{
        ...styles[variant],
        width: full ? "100%" : "auto",
        padding: "11px 16px",
        borderRadius: "var(--ht-radius-sm)",
        fontWeight: 600,
        fontSize: 14,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.6 : 1,
        transition: "transform 100ms ease, opacity 100ms ease",
      }}
    >
      {children}
    </button>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div
      style={{
        background: "rgba(239, 83, 80, 0.08)",
        border: "1px solid rgba(239, 83, 80, 0.35)",
        color: "var(--ht-error)",
        padding: "10px 12px",
        borderRadius: "var(--ht-radius-sm)",
        fontSize: 13,
        marginBottom: 16,
      }}
    >
      {message}
    </div>
  );
}
