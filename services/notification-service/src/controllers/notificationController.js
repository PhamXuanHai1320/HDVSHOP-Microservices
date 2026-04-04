const notificationService = require("../services/notificationService");
const { validateCreateEmailLog, validateUpdateEmailLog } = require("../validators/notificationValidator");
const { handleError } = require("../middleware/errorHandler");
const { sendPaymentSuccessEmail } = require("../services/emailService");
const pool = require("../config/database");

const createEmailLog = async (req, res) => {
    const validation = validateCreateEmailLog(req.body);
    if (!validation.valid) {
        return res.status(400).json({ success: false, error: validation.errors });
    }

    const { toEmail, subject, content } = validation.data;

    try {
        const emailLog = await notificationService.createEmailLog(toEmail, subject, content);
        return res.status(201).json({ success: true, data: emailLog });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const getEmailLogs = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 100");
        return res.json({ success: true, data: result.rows });
    } catch (error) {
        return handleError(error, res);
    }
};

const getEmailLogsPaginated = async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;

    try {
        const emailLogs = await notificationService.getEmailLogs(limit, offset);
        return res.status(200).json({ success: true, data: emailLogs });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const getEmailLogById = async (req, res) => {
    const { id } = req.params;

    try {
        const emailLog = await notificationService.getEmailLogById(parseInt(id));
        if (!emailLog) {
            return res.status(404).json({ success: false, error: "Email log not found" });
        }
        return res.status(200).json({ success: true, data: emailLog });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const getEmailLogsByEmail = async (req, res) => {
    const { email } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;

    try {
        const emailLogs = await notificationService.getEmailLogsByEmail(email, limit, offset);
        return res.status(200).json({ success: true, data: emailLogs });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const updateEmailLogStatus = async (req, res) => {
    const validation = validateUpdateEmailLog(req.body);
    if (!validation.valid) {
        return res.status(400).json({ success: false, error: validation.errors });
    }

    const { id } = req.params;
    const { status, sentAt } = validation.data;

    try {
        const emailLog = await notificationService.updateEmailLogStatus(
            parseInt(id), status, sentAt
        );
        if (!emailLog) {
            return res.status(404).json({ success: false, error: "Email log not found" });
        }
        return res.status(200).json({ success: true, data: emailLog });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const deleteEmailLog = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await notificationService.deleteEmailLog(parseInt(id));
        if (!result) {
            return res.status(404).json({ success: false, error: "Email log not found" });
        }
        return res.status(204).send();
    } catch (error) {
        handleError(error, res, 500);
    }
};

const getPendingCount = async (req, res) => {
    try {
        const count = await notificationService.getPendingCount();
        return res.status(200).json({ success: true, data: { pendingCount: count } });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const markAllAsSent = async (req, res) => {
    try {
        const count = await notificationService.markAllAsSent();
        return res.status(200).json({ success: true, data: { updatedCount: count } });
    } catch (error) {
        handleError(error, res, 500);
    }
};

const handlePaymentSuccessEvent = async (req, res) => {
    try {
        const {
            user_id,
            order_id,
            payment_id,
            amount,
            transaction_id,
            customer_email,
        } = req.body || {};

        if (!user_id || !order_id || !payment_id || !amount || !customer_email) {
            return res.status(400).json({
                success: false,
                error: "user_id, order_id, payment_id, amount and customer_email are required",
            });
        }

        const amountText = Number(amount).toLocaleString("vi-VN");
        const title = `Thanh toan thanh cong don #${order_id}`;
        const content = `Cam on ban da thanh toan don hang #${order_id}. So tien: ${amountText} VND.`;

        try {
            await sendPaymentSuccessEmail({
                toEmail: customer_email,
                orderId: order_id,
                paymentId: payment_id,
                amount,
                transactionId: transaction_id || null,
            });

            await pool.query(
                `INSERT INTO email_logs (to_email, subject, content, status, created_at, sent_at)
                 VALUES ($1, $2, $3, $4, NOW(), NOW())`,
                [customer_email, title, content, "SENT"]
            );
        } catch (mailError) {
            await pool.query(
                `INSERT INTO email_logs (to_email, subject, content, status, created_at)
                 VALUES ($1, $2, $3, $4, NOW())`,
                [customer_email, title, `${content}\nMail error: ${mailError.message}`, "FAILED"]
            );
            throw mailError;
        }

        return res.status(201).json({
            success: true,
            message: "PAYMENT_SUCCESS event processed and email sent",
        });
    } catch (error) {
        return handleError(error, res);
    }
};

module.exports = {
    createEmailLog,
    getEmailLogs,
    getEmailLogsPaginated,
    getEmailLogById,
    getEmailLogsByEmail,
    updateEmailLogStatus,
    deleteEmailLog,
    getPendingCount,
    markAllAsSent,
    handlePaymentSuccessEvent,
};
