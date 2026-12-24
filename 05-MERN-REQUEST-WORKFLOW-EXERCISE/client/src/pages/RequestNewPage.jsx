import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getErrorInfo } from "../api/axiosClient";
import * as requestApi from "../api/requestApi";
import Message from "../components/Message";
import { LOAN_TYPES, validateRequestFields } from "../utils/validators";

export default function RequestNewPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ loanType: "HOME", amount: "", tenureMonths: "", purpose: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (busyRef.current) return;
    setError(null);
    const errs = validateRequestFields(form);
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await requestApi.create({
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      });
      navigate(`/requests/${res.data.data._id}`, {
        replace: true,
        state: { message: "Draft saved. Submit it when you are ready." },
      });
    } catch (err) {
      const info = getErrorInfo(err);
      setError({ message: info.message, errors: info.errors });
      busyRef.current = false;
      setBusy(false);
    }
  };

  const err = (name) => fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>;

  return (
    <div className="container">
      <nav>
        <Link to="/requests">Back to requests</Link>
      </nav>
      <h1>New request</h1>
      <Message type="error" text={error?.message} errors={error?.errors} />
      <form onSubmit={submit} noValidate>
        <label>
          Loan type
          <select id="loanType" name="loanType" value={form.loanType} onChange={change}>
            {LOAN_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err("loanType")}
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
        <button type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Save as draft"}
        </button>
      </form>
    </div>
  );
}
