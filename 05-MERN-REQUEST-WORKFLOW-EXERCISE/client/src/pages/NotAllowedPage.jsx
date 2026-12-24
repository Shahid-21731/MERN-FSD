import { Link } from "react-router";

export default function NotAllowedPage() {
  return (
    <div className="container">
      <h1>Not allowed</h1>
      <p>Your role does not have access to this page.</p>
      <Link to="/dashboard">Back to dashboard</Link>
    </div>
  );
}
