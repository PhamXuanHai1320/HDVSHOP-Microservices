const nodemailer = require("nodemailer");

const sendEmail = async ({ email, subject, message }) => {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASSWORD;

    // In local/dev without SMTP config, log and continue.
    if (!user || !pass) {
        console.log("[sendEmail] SMTP not configured. Email payload:", { email, subject, message });
        return;
    }

    const transporter = host
        ? nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass
            }
        })
        : nodemailer.createTransport({
            service: "gmail",
            auth: {
                user,
                pass
            }
        });

    await transporter.sendMail({
        from: process.env.SMTP_FROM || user,
        to: email,
        subject,
        text: message
    });
};

module.exports = sendEmail;
