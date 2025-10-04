const User = require('../models/User');
const argon2 = require('argon2');
const store = require('../store');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const isEmpty = require('../utils/isEmpty');
const express = require('express');
const app = express();

app.use(express.json()); // JSON body parse ke liye
app.use(express.urlencoded({ extended: true })); // form data parse ke liye


module.exports = async (req, res, next) => {
  try {
    console.log('Request body:', req.body);  // agar JSON bhej rahe ho
    console.log('Request fields:', req.fields);
    console.log('Login request received:', req.body); // <-- check ho raha hai ya nahi
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ $or: [{ email }, { username: email }] });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const correct = await argon2.verify(user.password, password);
    if (!correct) return res.status(400).json({ message: 'Wrong password' });

    const token = jwt.sign({ id: user._id, email: user.email }, store.config.secret, { expiresIn: '60d' });
    console.log('Login success, sending token');
    res.status(200).json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
