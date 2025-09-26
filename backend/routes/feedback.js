const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Submit feedback
router.post('/', [
  body('name').isString().isLength({ min: 2, max: 255 }).withMessage('Name must be 2-255 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('category').isIn(['general', 'bug', 'feature', 'content', 'accessibility', 'technical']).withMessage('Invalid category'),
  body('rating').isIn(['excellent', 'good', 'average', 'poor']).withMessage('Invalid rating'),
  body('subject').isString().isLength({ min: 5, max: 500 }).withMessage('Subject must be 5-500 characters'),
  body('message').isString().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
  body('improvements').optional().isString().isLength({ max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }

    const { name, email, category, rating, subject, message, improvements } = req.body;

    // Store in database
    const result = await db.query(`
      INSERT INTO feedback (name, email, category, rating, subject, message, improvements, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'new')
      RETURNING id, created_at
    `, [name, email, category, rating, subject, message, improvements || null]);

    const feedbackId = result.rows[0].id;
    const createdAt = result.rows[0].created_at;

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        id: feedbackId,
        createdAt
      }
    });

  } catch (error) {
    logger.error('Feedback submission error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to submit feedback'
    });
  }
});

// Get feedback (admin only - you might want to add authentication)
router.get('/', async (req, res) => {
  try {
    const { status, category, rating, limit = 50, offset = 0 } = req.query;
    
    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      whereConditions.push(`status = $${paramCount}`);
      queryParams.push(status);
    }

    if (category) {
      paramCount++;
      whereConditions.push(`category = $${paramCount}`);
      queryParams.push(category);
    }

    if (rating) {
      paramCount++;
      whereConditions.push(`rating = $${paramCount}`);
      queryParams.push(rating);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    
    paramCount++;
    const limitParam = `$${paramCount}`;
    queryParams.push(parseInt(limit));
    
    paramCount++;
    const offsetParam = `$${paramCount}`;
    queryParams.push(parseInt(offset));

    const result = await db.query(`
      SELECT id, name, email, category, rating, subject, message, improvements, status, created_at
      FROM feedback 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `, queryParams);

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM feedback ${whereClause}`;
    const countResult = await db.query(countQuery, queryParams.slice(0, -2));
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
    logger.error('Get feedback error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve feedback'
    });
  }
});

// Update feedback status (admin only)
router.patch('/:id/status', [
  body('status').isIn(['new', 'reviewed', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status')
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
      return res.status(400).json({ error: 'Valid feedback ID is required' });
    }

    const result = await db.query(`
      UPDATE feedback 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, status, updated_at
    `, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json({
      success: true,
      message: 'Feedback status updated',
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Update feedback status error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update feedback status'
    });
  }
});

// Get feedback by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid feedback ID is required' });
    }

    const result = await db.query(
      'SELECT * FROM feedback WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json({
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Get feedback error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve feedback'
    });
  }
});

// Get feedback statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_feedback,
        COUNT(CASE WHEN status = 'new' THEN 1 END) as new_feedback,
        COUNT(CASE WHEN status = 'reviewed' THEN 1 END) as reviewed_feedback,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_feedback,
        COUNT(CASE WHEN rating = 'excellent' THEN 1 END) as excellent_ratings,
        COUNT(CASE WHEN rating = 'good' THEN 1 END) as good_ratings,
        COUNT(CASE WHEN rating = 'average' THEN 1 END) as average_ratings,
        COUNT(CASE WHEN rating = 'poor' THEN 1 END) as poor_ratings,
        COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as today_feedback
      FROM feedback
    `);

    const stats = result.rows[0];
    
    res.json({
      data: {
        totalFeedback: parseInt(stats.total_feedback),
        newFeedback: parseInt(stats.new_feedback),
        reviewedFeedback: parseInt(stats.reviewed_feedback),
        resolvedFeedback: parseInt(stats.resolved_feedback),
        excellentRatings: parseInt(stats.excellent_ratings),
        goodRatings: parseInt(stats.good_ratings),
        averageRatings: parseInt(stats.average_ratings),
        poorRatings: parseInt(stats.poor_ratings),
        todayFeedback: parseInt(stats.today_feedback)
      }
    });

  } catch (error) {
    logger.error('Get feedback stats error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve feedback statistics'
    });
  }
});

// Get feedback by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;
    
    const result = await db.query(`
      SELECT id, name, email, category, rating, subject, message, status, created_at
      FROM feedback 
      WHERE category = $1
      ORDER BY created_at DESC
      LIMIT $2
    `, [category, parseInt(limit)]);

    res.json({
      data: result.rows,
      category,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get feedback by category error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve feedback by category'
    });
  }
});

// Get feedback by rating
router.get('/rating/:rating', async (req, res) => {
  try {
    const { rating } = req.params;
    const { limit = 20 } = req.query;
    
    if (!['excellent', 'good', 'average', 'poor'].includes(rating)) {
      return res.status(400).json({ error: 'Invalid rating value' });
    }
    
    const result = await db.query(`
      SELECT id, name, email, category, rating, subject, message, status, created_at
      FROM feedback 
      WHERE rating = $1
      ORDER BY created_at DESC
      LIMIT $2
    `, [rating, parseInt(limit)]);

    res.json({
      data: result.rows,
      rating,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get feedback by rating error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve feedback by rating'
    });
  }
});

module.exports = router;
