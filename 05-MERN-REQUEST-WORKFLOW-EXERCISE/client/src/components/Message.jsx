// type: "success" | "error". `errors` is the list from a 400 response.
export default function Message({ type = "success", text, errors = [] }) {
  if (!text) return null;
  return (
    <div className={`msg ${type}`} role={type === "error" ? "alert" : "status"}>
      {text}
      {errors.length > 0 && (
        <ul>
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
