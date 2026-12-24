const User = require("../model/userSchema");
const AppError = require("../utils/AppError");

const clean = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

exports.register = async (body) => {
  const { name, email, password, age } = body;
  if (typeof email === "string") {
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) throw new AppError(409, "Email already exists");
  }
  // role is never taken from the body: the schema default (USER) is used
  const user = await User.create({ name, email, password, age });
  return clean(user);
};

exports.login = async ({ email, password } = {}) => {
  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) throw new AppError(404, "User not found with this email");
  if (!(await user.comparePassword(password))) throw new AppError(401, "Incorrect password");
  return user;
};

exports.clean = clean;
