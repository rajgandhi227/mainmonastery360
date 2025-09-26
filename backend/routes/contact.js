const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');
const nodemailer = require('nodemailer');

const router = express.Router();

// Email configuration
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Submit contact form
router.post('/', [
  body('name').isString().isLength({ min: 2, max: 255 }).withMessage('Name must be 2-255 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('subject').isString().isLength({ min: 5, max: 500 }).withMessage('Subject must be 5-500 characters'),
  body('category').optional().isString().isLength({ max: 100 }),
  body('message').isString().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { name, email, subject, category, message } = req.body;

    // Store in database
    const result = await db.query(`
      INSERT INTO contact_messages (name, email, subject, category, message, status)
      VALUES ($1, $2, $3, $4, $5, 'new')
      RETURNING id, created_at
    `, [name, email, subject, category || null, message]);

    const contactId = result.rows[0].id;
    const createdAt = result.rows[0].created_at;

    // Send email notification (optional)
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = createTransporter();
        
        const mailOptions = {
          from: process.env.FROM_EMAIL || process.env.SMTP_USER,
          to: process.env.SMTP_USER, // Admin email
          subject: `New Contact Form Submission: ${subject}`,
          html: `
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Category:</strong> ${category || 'Not specified'}</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br>')}</p>
            <hr>
            <p><small>Submitted on: ${new Date(createdAt).toLocaleString()}</small></p>
            <p><small>Contact ID: ${contactId}</small></p>
          `
        };

        await transporter.sendMail(mailOptions);
        logger.info(`Contact form email sent for ID: ${contactId}`);
      } catch (emailError) {
        logger.error('Failed to send contact form email:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.json({
      success: true,
      message: 'Contact form submitted successfully',
      data: {
        id: contactId,
        createdAt
      }
    });

  } catch (error) {
    logger.error('Contact form submission error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to submit contact form'
    });
  }
});

// Get contact messages (admin only - you might want to add authentication)
router.get('/', async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;
    
    let whereClause = '';
    let queryParams = [];
    
    if (status) {
      whereClause = 'WHERE status = $1';
      queryParams.push(status);
    }

    const result = await db.query(`
      SELECT id, name, email, subject, category, message, status, created_at
      FROM contact_messages 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `, [...queryParams, parseInt(limit), parseInt(offset)]);

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM contact_messages ${whereClause}`;
    const countResult = await db.query(countQuery, queryParams);
    const totalCount = parseInt(countResult.rows[0].count);

    res.json({
      data: result.rows,
      pagination: {
        total: totalCount,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + parseInt(limit)) < totalCount
      }
    });

  } catch (error) {
    logger.error('Get contact messages error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve contact messages'
    });
  }
});

// Update contact message status (admin only)
router.patch('/:id/status', [
  body('status').isIn(['new', 'read', 'replied', 'closed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid contact message ID is required' });
    }

    const result = await db.query(`
      UPDATE contact_messages 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, status, updated_at
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Contact message not found' });
    }

    res.json({
      success: true,
      message: 'Contact message status updated',
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Update contact status error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update contact message status'
    });
  }
});

// Get contact message by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid contact message ID is required' });
    }

    const result = await db.query(
      'SELECT * FROM contact_messages WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Contact message not found' });
    }

    res.json({
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Get contact message error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve contact message'
    });
  }
});

// Get contact statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_messages,
        COUNT(CASE WHEN status = 'new' THEN 1 END) as new_messages,
        COUNT(CASE WHEN status = 'read' THEN 1 END) as read_messages,
        COUNT(CASE WHEN status = 'replied' THEN 1 END) as replied_messages,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_messages,
        COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as today_messages
      FROM contact_messages
    `);

    const stats = result.rows[0];
    
    res.json({
      data: {
        totalMessages: parseInt(stats.total_messages),
        newMessages: parseInt(stats.new_messages),
        readMessages: parseInt(stats.read_messages),
        repliedMessages: parseInt(stats.replied_messages),
        closedMessages: parseInt(stats.closed_messages),
        todayMessages: parseInt(stats.today_messages)
      }
    });

  } catch (error) {
    logger.error('Get contact stats error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve contact statistics'
    });
  }
});

module.exports = router;
