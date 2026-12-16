import dotenv from "dotenv"

dotenv.config({
    path: "./.env"
})

import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Your Name" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name) {
    const subject = 'Welcome to Backend Ledger!';

    const text = `
Hello ${name},

Welcome to Backend Ledger!

We're excited to have you on board. Your account has been successfully registered with Backend Ledger.

You can now get started and explore our banking services.

Thank you for choosing Backend Ledger. We look forward to serving you!

Best Regards,
Team Backend Ledger
Your Trusted Banking Partner
`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 10px;">

        <h2 style="color: #1e3a8a; text-align: center;">
            Backend Ledger
        </h2>

        <hr style="border: 0; border-top: 1px solid #e5e7eb;">

        <h3 style="color: #222;">Welcome, ${name}!</h3>

        <p style="color: #444; font-size: 15px; line-height: 1.6;">
            Thank you for registering with <strong>Backend Ledger</strong>.
            We're excited to have you as a part of our community.
        </p>

        <p style="color: #444; font-size: 15px; line-height: 1.6;">
            Your account has been successfully registered.
            You can now get started and explore our banking services.
        </p>

        <div style="text-align: center; margin: 30px 0;">
            <span style="background-color: #1e3a8a; color: white; padding: 12px 25px; border-radius: 5px;">
                Welcome Aboard!
            </span>
        </div>

        <p style="color: #444; font-size: 15px;">
            Thank you for choosing Backend Ledger.
        </p>

        <p style="color: #444;">
            Best Regards,<br>
            <strong>Team Backend Ledger</strong><br>
            Your Trusted Banking Partner
        </p>

        <hr style="border: 0; border-top: 1px solid #e5e7eb;">

        <p style="color: #999; font-size: 12px; text-align: center;">
            This is an automated email. Please do not reply to this message.
        </p>

    </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}

const sendTransactionEmail = async(userEmail,name,amount, toAccount) => {
    const subject = 'Transaction Successful!';
    const text = `Hello ${name},\n\nYour transaction of Rs.${amount} to account ${toAccount} was successful`
    const html = `<p>Hello ${name},</p><p>Your transaction of Rs.${name} to account ${toAccount} was successful`

    await sendEmail(userEmail,subject,text,html);

}

const sendTransactionFailureEmail = async(userEmail,name,amount, toAccount) => {
    const subject = 'Transaction Failed!';
    const text = `Hello ${name},\n\nYour transaction of Rs.${amount} to account ${toAccount} was Failed`
    const html = `<p>Hello ${name},</p><p>Your transaction of Rs.${name} to account ${toAccount} was Failed`

    await sendEmail(userEmail,subject,text,html);

}

export {sendRegistrationEmail,sendTransactionEmail,sendTransactionFailureEmail}