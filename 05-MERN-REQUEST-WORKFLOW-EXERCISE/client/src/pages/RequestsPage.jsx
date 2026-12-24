import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { getErrorInfo } from "../api/axiosClient";
import * as requestApi from "../api/requestApi";
import Loading from "../components/Loading";
import Message from "../components/Message";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

const money = (n) => Number(n).toLocaleString("en-IN");

export default function RequestsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user.role === "ADMIN";
  const statuses = isAdmin
    ? ["PENDING", "APPROVED", "REJECTED", "CANCELLED"]
    : ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    let alive = true;
    (isAdmin ? requestApi.listAll() : requestApi.listMine())
      .then((res) => alive && setRequests(res.data.data))
      .catch((err) => alive && setError(getErrorInfo(err).message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [isAdmin]);

  const shown = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className="container">
      <nav>
        <Link to="/dashboard">Dashboard</Link>
      </nav>
      <h1>{isAdmin ? "All requests" : "My requests"}</h1>
      <Message type="success" text={location.state?.message} />
      <Message type="error" text={error} />
      <div className="row">
        <label style={{ flexDirection: "row", alignItems: "center" }}>
          Status&nbsp;
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {!isAdmin && (
          <Link to="/requests/new">
            <button type="button">New request</button>
          </Link>
        )}
      </div>
      {loading ? (
        <Loading />
      ) : shown.length === 0 ? (
        <p>No requests yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              {isAdmin && <th>Requester</th>}
              <th>Loan type</th>
              <th>Amount</th>
              <th>Tenure</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r._id} className="click" onClick={() => navigate(`/requests/${r._id}`)}>
                {isAdmin && (
                  <td>
                    {r.user?.name}
                    <br />
                    <small>{r.user?.email}</small>
                  </td>
                )}
                <td>{r.loanType}</td>
                <td>{money(r.amount)}</td>
                <td>{r.tenureMonths} months</td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
