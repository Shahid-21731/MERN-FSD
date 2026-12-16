export function Field({ label, name, error, ...props }) {
  return <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} {...props} />{error && <p className="field-error" id={`${name}-error`}>{error}</p>}</div>;
}

export function ErrorMessage({ error }) {
  if (!error?.message) return null;
  return <div className="notice error" role="alert"><p>{error.message}</p>{error.errors?.length > 0 && <ul>{error.errors.map((message, index) => <li key={index}>{message}</li>)}</ul>}</div>;
}

export function AuthLayout({ eyebrow, title, description, children, footer }) {
  return <main className="auth-shell"><section className="auth-card"><div className="card-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{children}<div className="card-footer">{footer}</div></section><p className="shell-note">A little more peace of mind, all in one place.</p></main>;
}
