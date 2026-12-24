import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { getErrorInfo } from "../api/axiosClient";
import * as requestApi from "../api/requestApi";
import ConfirmInline from "../components/ConfirmInline";
import Loading from "../components/Loading";
import Message from "../components/Message";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { LOAN_TYPES, validateRemarks, validateRequestFields } from "../utils/validators";

const EDIT_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const fmtDate = (d) => (d ? new Date(d).toLocaleString() : "-");

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); // { status, message }
  const [note, setNote] = useState(
    location.state?.message ? { type: "success", text: location.state.message, errors: [] } : null
  );
  const [mode, setMode] = useState("view"); // view | edit | submit | discard | cancel | approve | reject
  const [action, setAction] = useState("idle"); // idle | running
  const runningRef = useRef(false);
  const [form, setForm] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [remarks, setRemarks] = useState("");

  // One fetch function: called on load and after every action.
  const fetchRequest = useCallback(async () => {
    try {
      const res = await requestApi.getOne(id);
      setRequest(res.data.data);
      setLoadError(null);
    } catch (err) {
      const info = getErrorInfo(err);
      setRequest(null);
      setLoadError({ status: info.status, message: info.message });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  // Runs one action. 409 means the screen is out of date: show the message, then re-fetch.
  const run = async (fn, { onSuccess } = {}) => {
    if (runningRef.current) return;
    runningRef.current = true;
    setAction("running");
    setNote(null);
    try {
      const res = await fn();
      if (onSuccess) {
        onSuccess(res);
        return;
      }
      setNote({ type: "success", text: res.data.message, errors: [] });
      await fetchRequest();
      setMode("view");
    } catch (err) {
      const info = getErrorInfo(err);
      setNote({ type: "error", text: info.message, errors: info.errors });
      if (info.status === 409) {
        await fetchRequest();
        setMode("view");
      }
    } finally {
      runningRef.current = false;
      setAction("idle");
    }
  };

  if (loading) return <Loading />;

  if (loadError) {
    return (
      <div className="container">
        <Message type="error" text={loadError.status === 404 ? "Request not found" : loadError.message} />
        <Link to="/requests">Back to requests</Link>
      </div>
    );
  }

  const isAdmin = user.role === "ADMIN";
  const ownerId = request.user?._id || request.user;
  const isOwner = !isAdmin && ownerId === user._id;
  const busy = action === "running";
  const cancelMode = () => {
    setMode("view");
    setFieldErrors({});
  };

  const startEdit = () => {
    setForm({
      loanType: request.loanType,
      amount: request.amount,
      tenureMonths: request.tenureMonths,
      purpose: request.purpose,
    });
    setFieldErrors({});
    setNote(null);
    setMode("edit");
  };

  const saveEdit = (e) => {
    e.preventDefault();
    const errs = validateRequestFields(form, EDIT_FIELDS);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return; // invalid: no request
    run(() =>
      requestApi.edit(id, {
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: String(form.purpose).trim(),
      })
    );
  };

  const decide = (status) => {
    const msg = validateRemarks(remarks, status === "REJECTED");
    if (msg) {
      setNote({ type: "error", text: msg, errors: [] });
      setMode("view");
      return;
    }
    const body = { status };
    if (remarks.trim()) body.remarks = remarks.trim();
    run(() => requestApi.decide(id, body));
  };

  const confirmRow = (kind, label, question, onYes, className) =>
    mode === kind ? (
      <ConfirmInline question={question} onYes={onYes} onNo={() => setMode("view")} disabled={busy} />
    ) : (
      <button type="button" className={className} disabled={busy || mode === "edit"} onClick={() => { setNote(null); setMode(kind); }}>
        {label}
      </button>
    );

  const err = (name) => fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>;
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="container">
      <nav>
        <Link to="/requests">Back to requests</Link>
      </nav>
      <h1>
        Request <StatusBadge status={request.status} />
      </h1>
      {note && <Message type={note.type} text={note.text} errors={note.errors} />}

      {mode === "edit" ? (
        <form onSubmit={saveEdit} noValidate>
          <label>
            Loan type
            <select id="loanType" name="loanType" value={form.loanType} onChange={change}>
              {LOAN_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Amount
            <input id="amount" name="amount" type="number" placeholder="Amount" value={form.amount} onChange={change} />
            {err("amount")}
          </label>
          <label>
            Tenure (months)
            <input id="tenureMonths" name="tenureMonths" type="number" placeholder="Tenure in months" value={form.tenureMonths} onChange={change} />
            {err("tenureMonths")}
          </label>
          <label>
            Purpose
            <textarea id="purpose" name="purpose" placeholder="Purpose" rows={3} value={form.purpose} onChange={change} />
            {err("purpose")}
          </label>
          <div className="row">
            <button type="submit" disabled={busy}>
              {busy ? "Please wait..." : "Save changes"}
            </button>
            <button type="button" className="secondary" onClick={cancelMode} disabled={busy}>
              Cancel edit
            </button>
          </div>
        </form>
      ) : (
        <dl>
          {isAdmin && (
            <>
              <dt>Requester</dt>
              <dd>
                {request.user?.name} ({request.user?.email})
              </dd>
            </>
          )}
          <dt>Loan type</dt>
          <dd>{request.loanType}</dd>
          <dt>Amount</dt>
          <dd>{Number(request.amount).toLocaleString("en-IN")}</dd>
          <dt>Tenure</dt>
          <dd>{request.tenureMonths} months</dd>
          <dt>Purpose</dt>
          <dd>{request.purpose}</dd>
          <dt>Created</dt>
          <dd>{fmtDate(request.createdAt)}</dd>
          <dt>Submitted at</dt>
          <dd>{fmtDate(request.submittedAt)}</dd>
          <dt>Reviewed by</dt>
          <dd>{request.reviewedBy?.name || "-"}</dd>
          <dt>Reviewed at</dt>
          <dd>{fmtDate(request.reviewedAt)}</dd>
          <dt>Remarks</dt>
          <dd>{request.remarks || "-"}</dd>
        </dl>
      )}

      {isOwner && request.status === "DRAFT" && mode !== "edit" && (
        <div className="row">
          <button type="button" disabled={busy || mode !== "view"} onClick={startEdit}>
            Edit
          </button>
          {confirmRow("submit", "Submit", "After submitting you cannot edit. Submit now?", () => run(() => requestApi.submit(id)))}
          {confirmRow(
            "discard",
            "Discard",
            "Discard this draft?",
            () =>
              run(() => requestApi.discard(id), {
                onSuccess: () => navigate("/requests", { replace: true, state: { message: "Draft discarded." } }),
              }),
            "danger"
          )}
        </div>
      )}

      {isOwner && request.status === "PENDING" && (
        <div className="row">
          {confirmRow("cancel", "Cancel request", "Cancel this request?", () => run(() => requestApi.cancel(id)), "danger")}
        </div>
      )}

      {isAdmin && request.status === "PENDING" && (
        <>
          <label style={{ maxWidth: 420 }}>
            Remarks (required to reject, max 300 characters)
            <textarea id="remarks" name="remarks" placeholder="Remarks" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </label>
          <div className="row">
            {confirmRow("approve", "Approve", "Approve this request?", () => decide("APPROVED"))}
            {confirmRow("reject", "Reject", "Reject this request?", () => decide("REJECTED"), "danger")}
          </div>
        </>
      )}
    </div>
  );
}
