import { Link } from 'react-router';
export default function NotFoundPage() { return <main className="auth-shell"><section className="auth-card"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>Looks like you’re lost.</h1><p>We couldn’t find the page you’re looking for.</p><Link className="primary-button link-button" to="/">Back to home →</Link></section></main>; }
