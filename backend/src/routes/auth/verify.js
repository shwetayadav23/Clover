const router = require('express').Router();
const AuthCode = require('../../models/AuthCode');
const Email = require('../../models/Email');
const User = require('../../models/User');
const config = require('../../../config');
const randomstring = require('randomstring');
const moment = require('moment');
const { isEmail } = require('validator');
const isEmpty = require('../../utils/isEmpty');
const bcrypt = require('bcryptjs'); // top pe require

router.post('*', async (req, res) => {
  try {
    let { username, email, firstName, lastName, password } = req.body;

    // Validation
    if (isEmpty(username)) return res.status(400).json({ status: 'error', message: 'username required', username: 'username required' });
    if (isEmpty(email)) return res.status(400).json({ status: 'error', message: 'email required', email: 'email required' });
    if (!isEmail(email)) return res.status(400).json({ status: 'error', message: 'must be a valid email', email: 'must be a valid email' });
    if (isEmpty(firstName)) return res.status(400).json({ status: 'error', message: 'first name required', firstName: 'first name required' });
    if (isEmpty(lastName)) return res.status(400).json({ status: 'error', message: 'last name required', lastName: 'last name required' });
    if (isEmpty(password)) return res.status(400).json({ status: 'error', message: 'password required', password: 'password required' });
    if (password.length < 6) return res.status(400).json({ status: 'error', password: 'password too short, must be at least 6 characters' });

    email = email.toLowerCase();

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username,
      email,
      firstName,
      lastName,
      password: hashedPassword,
      level: 'user', // default level
      favorites: [],
      tagLine: 'New Clover User',
    });
    await newUser.save();

    // Invalidate old auth codes
    await AuthCode.updateMany({ email }, { $set: { valid: false } });

    // Create new auth code
    const authCode = AuthCode({
      code: randomstring.generate({ charset: 'numeric', length: 6 }),
      valid: true,
      email,
      expires: moment().add(10, 'minutes').toDate(),
    });
    await authCode.save();

    // Queue verification email
    const entry = Email({
      from: config.nodemailer.from,
      to: email,
      subject: `${config.appTitle || config.appName || 'Clover'} - Verification Code`,
      html: `<p>Hello ${firstName},<br/><br/>Here is your verification code: ${authCode.code}</p>`,
    });
    await entry.save();

    // Send response
    res.status(200).json({
      status: 'success',
      message: 'user created and email queued',
      user: {
        username: newUser.username,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
      },
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'server error' });
  }
});

module.exports = router;
