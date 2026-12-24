const User = require("../model/userSchema");
const AppError = require("../utils/AppError");

const FIELDS = ["name", "email", "password", "age", "role"];

const isValidId = (id) => /^[a-f\d]{24}$/i.test(id);

// Never return the password hash.
const clean = (doc) => {
  const obj = doc.toObject();
  delete obj.password;
  return obj;
};

const pick = (body) => {
  const data = {};
  FIELDS.forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  return data;
};

const emailTaken = async (email, exceptId) => {
  if (typeof email !== "string") return false;
  const found = await User.findOne({ email: email.toLowerCase().trim() });
  return Boolean(found && (!exceptId || !found._id.equals(exceptId)));
};

exports.addUser = async (body) => {
  const data = pick(body);
  if (await emailTaken(data.email)) throw new AppError(409, "Email already exists");
  const user = await User.create(data); // role defaults to USER
  return clean(user);
};

exports.getAllUsers = async () => User.find().sort({ createdAt: -1 }).lean();

const loadUser = async (id) => {
  if (!isValidId(id)) throw new AppError(400, "Invalid user id");
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

exports.getAUser = async (id) => clean(await loadUser(id));

exports.updateUser = async (id, body) => {
  if (!isValidId(id)) throw new AppError(400, "Invalid user id");
  const data = pick(body);
  if (Object.keys(data).length === 0) throw new AppError(400, "No fields provided to update");
  const user = await loadUser(id);
  if (data.email !== undefined && (await emailTaken(data.email, user._id))) {
    throw new AppError(409, "Email already exists");
  }
  Object.assign(user, data);
  await user.save(); // validators run on the changed fields; a new password is re-hashed by the hook
  return clean(user);
};

exports.deleteUser = async (id) => {
  const user = await loadUser(id);
  await user.deleteOne();
};
