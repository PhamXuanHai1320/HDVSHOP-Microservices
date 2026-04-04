const pool = require("../config/database");

class NotificationService {
    async createEmailLog(toEmail, subject, content) {
        try {
            const result = await pool.query(
                `INSERT INTO email_logs (to_email, subject, content, status, created_at)
                 VALUES ($1, $2, $3, 'PENDING', NOW())
                 RETURNING id, to_email, subject, content, status, created_at, sent_at`,
                [toEmail, subject, content]
            );
            return result.rows[0];
        } catch (error) {
            throw new Error(`Failed to create email log: ${error.message}`);
        }
    }

    async getEmailLogs(limit = 50, offset = 0) {
        try {
            const result = await pool.query(
                `SELECT id, to_email, subject, content, status, created_at, sent_at
                 FROM email_logs
                 ORDER BY created_at DESC
                 LIMIT $1 OFFSET $2`,
                [limit, offset]
            );
            return result.rows;
        } catch (error) {
            throw new Error(`Failed to fetch email logs: ${error.message}`);
        }
    }

    async getEmailLogById(emailLogId) {
        try {
            const result = await pool.query(
                `SELECT id, to_email, subject, content, status, created_at, sent_at
                 FROM email_logs
                 WHERE id = $1`,
                [emailLogId]
            );
            return result.rows[0] || null;
        } catch (error) {
            throw new Error(`Failed to fetch email log: ${error.message}`);
        }
    }

    async getEmailLogsByEmail(toEmail, limit = 50, offset = 0) {
        try {
            const result = await pool.query(
                `SELECT id, to_email, subject, content, status, created_at, sent_at
                 FROM email_logs
                 WHERE to_email = $1
                 ORDER BY created_at DESC
                 LIMIT $2 OFFSET $3`,
                [toEmail, limit, offset]
            );
            return result.rows;
        } catch (error) {
            throw new Error(`Failed to fetch email logs: ${error.message}`);
        }
    }

    async updateEmailLogStatus(emailLogId, status, sentAt = null) {
        try {
            const sent_at = sentAt || (status === 'SENT' ? new Date().toISOString() : null);
            const result = await pool.query(
                `UPDATE email_logs
                 SET status = $1, sent_at = $2
                 WHERE id = $3
                 RETURNING id, to_email, subject, content, status, created_at, sent_at`,
                [status, sent_at, emailLogId]
            );
            return result.rows[0] || null;
        } catch (error) {
            throw new Error(`Failed to update email log: ${error.message}`);
        }
    }

    async deleteEmailLog(emailLogId) {
        try {
            const result = await pool.query(
                `DELETE FROM email_logs
                 WHERE id = $1
                 RETURNING id`,
                [emailLogId]
            );
            return result.rows[0] || null;
        } catch (error) {
            throw new Error(`Failed to delete email log: ${error.message}`);
        }
    }

    async getPendingCount() {
        try {
            const result = await pool.query(
                `SELECT COUNT(*) as count
                 FROM email_logs
                 WHERE status = 'PENDING'`
            );
            return parseInt(result.rows[0].count, 10);
        } catch (error) {
            throw new Error(`Failed to get pending count: ${error.message}`);
        }
    }

    async markAllAsSent() {
        try {
            const result = await pool.query(
                `UPDATE email_logs
                 SET status = 'SENT', sent_at = NOW()
                 WHERE status = 'PENDING'
                 RETURNING id`
            );
            return result.rowCount;
        } catch (error) {
            throw new Error(`Failed to mark all as sent: ${error.message}`);
        }
    }
}

module.exports = new NotificationService();
