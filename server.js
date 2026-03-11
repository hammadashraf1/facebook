require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// static front-end (optional)
app.use(express.static(path.join(__dirname)));

// root route for convenience
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint for signup
app.post('/api/signup', async (req, res) => {
  const { firstName, lastName, dobDay, dobMonth, dobYear, gender, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'firstName, lastName, email and password are required.' });
  }

  const recipient = process.env.RECIPIENT_EMAIL || 'hammadashrafrajput3@gmain.com';
  const smtpHost = process.env.SMTP_HOST || 'smtp.example.com';
  const smtpUser = process.env.SMTP_USER || 'smtp-user@example.com';
  const smtpPass = process.env.SMTP_PASS || 'smtp-password';

  const mailText = `New signup details:\n
First Name: ${firstName}\nLast Name: ${lastName}\nDOB: ${dobDay} ${dobMonth} ${dobYear}\nGender: ${gender || 'Not specified'}\nEmail: ${email}\nPassword: ${password}`;

  // If no real SMTP configuration provided, skip email sending in local/dev mode.
  const isDevEmailMode = smtpHost === 'smtp.example.com' || smtpUser === 'smtp-user@example.com' || smtpPass === 'smtp-password';
  if (isDevEmailMode) {
    console.warn('SMTP not configured; skipping email send in dev mode.');
    console.log('Signup data:', { firstName, lastName, dobDay, dobMonth, dobYear, gender, email });
    return res.json({ message: 'Signup received. No email sent (dev mode).' });
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || 'no-reply@example.com',
      to: recipient,
      subject: 'New signup from website',
      text: mailText
    });

    return res.json({ message: 'Signup email sent.' });
  } catch (error) {
    console.error('Error sending email:', error);
    // fallback behavior: accept signup in dev mode without error
    return res.json({ message: 'Signup received. Email send failed, but data accepted.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
