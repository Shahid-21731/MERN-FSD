// Inline "Are you sure?" (never window.confirm).
export default function ConfirmInline({ question, onYes, onNo, disabled }) {
  return (
    <span className="confirm">
      {question}
      <button type="button" className="danger" onClick={onYes} disabled={disabled}>
        Yes
      </button>
      <button type="button" className="secondary" onClick={onNo} disabled={disabled}>
        No
      </button>
    </span>
  );
}
