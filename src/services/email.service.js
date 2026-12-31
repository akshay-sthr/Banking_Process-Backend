const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN,
    },
});

// Verify the connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error("Error connecting to email server:", error);
    } else {
        console.log("Email server is ready to send messages");
    }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Banking-sebi" <${process.env.EMAIL_USER}>`, // sender address
            to, // list of receivers
            subject, // Subject line
            text, // plain text body
            html, // html body
        });

        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

const sendRegistrationEmail = async (userEmail, name) => {
    const subject = "Welcome to Bank SEBI.";
    const text = `Hello ${name},\n\nThank you for registering at Bank SEBI. We're excited to have you on board!\n\nBest regards,\nThe Bank SEBI Team`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at Bank SEBI. We're excited to have you on board!</p><p>Best regards,<br>The Bank SEBI Team</p>`;

    await sendEmail(userEmail, subject, text, html);
};

const sendTransactionEmail = async (userEmail, name, amount, toAccount) => {
    const subject = "Transaction Information from Bank SEBI.";
    const text = `Hello ${name},\n\nA transaction of ${amount} has been made to account ${toAccount}.\n\nBest regards,\nThe Bank SEBI Team`;
    const html = `<p>Hello ${name},</p><p>A transaction of ${amount} has been made to account ${toAccount}.</p><p>Best regards,<br>The Bank SEBI Team</p>`;

    await sendEmail(userEmail, subject, text, html);
};

const sendTransactionFailureEmail = async (userEmail, name, amount, toAccount) => {
    const subject = "Transaction Failure Information from Bank SEBI.";
    const text = `Hello ${name},\n\nWe regret to inform you that a transaction of ${amount} to account ${toAccount} has failed.\n\nBest regards,\nThe Bank SEBI Team`;
    const html = `<p>Hello ${name},</p><p>We regret to inform you that a transaction of ${amount} to account ${toAccount} has failed.</p><p>Best regards,<br>The Bank SEBI Team</p>`;

    await sendEmail(userEmail, subject, text, html);
}



module.exports = { sendRegistrationEmail, sendTransactionEmail, sendTransactionFailureEmail };
