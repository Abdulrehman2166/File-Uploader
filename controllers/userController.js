const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const Joi = require("joi");

// Register a new user
const registerUser = async (req, res) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });

  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "User already exists." });

    const user = new User({ name, email, password });
    await user.save();

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET || "supersecretkey123", { expiresIn: "7d" });
    res.status(201).json({ user: { id: user._id, name, email }, token });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

// Login user
const loginUser = async (req, res) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });

  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET || "supersecretkey123", { expiresIn: "7d" });
    res.json({ user: { id: user._id, name: user.name, email }, token });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { registerUser, loginUser };
