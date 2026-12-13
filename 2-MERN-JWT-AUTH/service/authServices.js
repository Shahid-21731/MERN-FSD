const User = require("../model/userSchema");
const httpError = require("../utils/httpError");

const registerUser = async ({ name, email, password, age }) =>
  User.create({ name, email, password, age });

const loginUser = async ({ email, password }) => {

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) throw httpError(404, "User not found with this email");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw httpError(401, "Incorrect password");

  return user;
};

module.exports = { registerUser, loginUser };