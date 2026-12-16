const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required.';
  else if (!emailPattern.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegister(values) {
  const errors = validateLogin(values);
  if (!values.name.trim()) errors.name = 'Name is required.';
  if (values.password && (values.password.length < 8 || !/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password) || !/[^A-Za-z0-9\s]/.test(values.password))) {
    errors.password = 'Use at least 8 characters, including uppercase, lowercase, and a special character.';
  }
  if (String(values.age).trim() === '' || !Number.isInteger(Number(values.age)) || Number(values.age) < 18) {
    errors.age = 'Enter a whole number of 18 or above.';
  }
  return errors;
}

export function getErrorDetails(error) {
  if (!error.response) return { message: 'Cannot reach the server. Please try again.', errors: [] };
  return { message: error.response.data?.message || 'Something went wrong. Please try again.', errors: Array.isArray(error.response.data?.errors) ? error.response.data.errors : [] };
}
