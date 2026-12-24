const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

// Each validator returns an object of { field: message }. Empty object = valid.
export const validateRegister = ({ name, email, password, age }) => {
  const e = {};
  if (!String(name).trim()) e.name = "Name is required";
  if (!String(email).trim()) e.email = "Email is required";
  else if (!EMAIL.test(String(email).trim())) e.email = "Email is invalid";
  if (!password) e.password = "Password is required";
  else if (!PASSWORD.test(password))
    e.password = "Password must be at least 8 characters with an uppercase letter, a lowercase letter and a special character";
  if (String(age).trim() === "") e.age = "Age is required";
  else if (!Number.isInteger(Number(age))) e.age = "Age must be a whole number";
  else if (Number(age) < 18) e.age = "Age must be 18 or above";
  return e;
};

export const validateLogin = ({ email, password }) => {
  const e = {};
  if (!String(email).trim()) e.email = "Email is required";
  else if (!EMAIL.test(String(email).trim())) e.email = "Email is invalid";
  if (!password) e.password = "Password is required";
  return e;
};

// Mirrors the server rules for a loan request. With `only`, checks just those fields.
export const validateRequestFields = (f, only) => {
  const e = {};
  const check = (key) => !only || only.includes(key);
  if (check("loanType") && !LOAN_TYPES.includes(f.loanType)) e.loanType = "Choose a loan type";
  if (check("amount")) {
    const n = Number(f.amount);
    if (String(f.amount).trim() === "" || Number.isNaN(n)) e.amount = "Amount is required";
    else if (n < 10000 || n > 10000000) e.amount = "Amount must be between 10,000 and 10,000,000";
  }
  if (check("tenureMonths")) {
    const n = Number(f.tenureMonths);
    if (String(f.tenureMonths).trim() === "" || Number.isNaN(n)) e.tenureMonths = "Tenure is required";
    else if (!Number.isInteger(n)) e.tenureMonths = "Tenure must be a whole number of months";
    else if (n < 6 || n > 360) e.tenureMonths = "Tenure must be between 6 and 360 months";
  }
  if (check("purpose")) {
    const len = String(f.purpose).trim().length;
    if (len === 0) e.purpose = "Purpose is required";
    else if (len < 10 || len > 200) e.purpose = "Purpose must be 10 to 200 characters";
  }
  return e;
};

export const validateRemarks = (remarks, required) => {
  const text = String(remarks).trim();
  if (required && !text) return "Remarks are required when rejecting a request";
  if (text.length > 300) return "Remarks cannot exceed 300 characters";
  return "";
};
