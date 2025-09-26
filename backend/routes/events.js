const express = require('express');
const { query, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Get all events with optional filtering
router.get('/', [
  query('upcoming').optional().isBoolean(),
  query('featured').optional().isBoolean(),
  query('category').optional().isString(),
  query('monastery').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { upcoming, featured, category, monastery, limit = 50, offset = 0 } = req.query;
    
    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (upcoming === 'true') {
      paramCount++;
      whereConditions.push(`date >= $${paramCount}`);
      queryParams.push(new Date().toISOString().split('T')[0]);
    }

    if (featured === 'true') {
      paramCount++;
      whereConditions.push(`featured = $${paramCount}`);
      queryParams.push(true);
    }

    if (category) {
      paramCount++;
      whereConditions.push(`category = $${paramCount}`);
      queryParams.push(category);
    }

    if (monastery) {
      paramCount++;
      whereConditions.push(`monastery_name ILIKE $${paramCount}`);
      queryParams.push(`%${monastery}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    
    paramCount++;
    const limitParam = `$${paramCount}`;
    queryParams.push(parseInt(limit));
    
    paramCount++;
    const offsetParam = `$${paramCount}`;
    queryParams.push(parseInt(offset));

    const query = `
      SELECT 
        id, name, description, monastery_id, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url,
        created_at, updated_at
      FROM events 
      ${whereClause}
      ORDER BY date ASC, featured DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const result = await db.query(query, queryParams);
    
    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) FROM events ${whereClause}`;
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
    logger.error('Get events error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve events'
    });
  }
});

// Get single event by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid event ID is required' });
    }

    const result = await db.query(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Get event error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve event'
    });
  }
});

// Get upcoming events
router.get('/upcoming/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const result = await db.query(`
      SELECT 
        id, name, description, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url
      FROM events 
      WHERE date >= $1
      ORDER BY date ASC, featured DESC
      LIMIT $2
    `, [new Date().toISOString().split('T')[0], parseInt(limit)]);

    res.json({
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get upcoming events error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve upcoming events'
    });
  }
});

// Get featured events
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const result = await db.query(`
      SELECT 
        id, name, description, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url
      FROM events 
      WHERE featured = true AND date >= $1
      ORDER BY date ASC
      LIMIT $2
    `, [new Date().toISOString().split('T')[0], parseInt(limit)]);

    res.json({
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get featured events error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve featured events'
    });
  }
});

// Get events by date range
router.get('/date/:start/:end', async (req, res) => {
  try {
    const { start, end } = req.params;
    const { limit = 50 } = req.query;
    
    // Validate date format
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const result = await db.query(`
      SELECT 
        id, name, description, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url
      FROM events 
      WHERE date BETWEEN $1 AND $2
      ORDER BY date ASC, featured DESC
      LIMIT $3
    `, [start, end, parseInt(limit)]);

    res.json({
      data: result.rows,
      dateRange: { start, end },
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get events by date range error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve events by date range'
    });
  }
});

// Get events by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;
    
    const result = await db.query(`
      SELECT 
        id, name, description, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url
      FROM events 
      WHERE category = $1 AND date >= $2
      ORDER BY date ASC
      LIMIT $3
    `, [category, new Date().toISOString().split('T')[0], parseInt(limit)]);

    res.json({
      data: result.rows,
      category,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get events by category error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve events by category'
    });
  }
});

// Search events
router.get('/search/:query', async (req, res) => {
  try {
    const { query: searchQuery } = req.params;
    const { limit = 20 } = req.query;
    
    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const result = await db.query(`
      SELECT 
        id, name, description, monastery_name, 
        date, time, category, duration, participants, 
        booking_required, featured, image_url
      FROM events 
      WHERE 
        name ILIKE $1 OR 
        description ILIKE $1 OR 
        monastery_name ILIKE $1 OR 
        category ILIKE $1
      ORDER BY 
        CASE 
          WHEN name ILIKE $1 THEN 1
          WHEN description ILIKE $1 THEN 2
          ELSE 3
        END,
        date ASC
      LIMIT $2
    `, [`%${searchQuery}%`, parseInt(limit)]);

    res.json({
      data: result.rows,
      query: searchQuery,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Search events error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to search events'
    });
  }
});

// Get event statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_events,
        COUNT(CASE WHEN date >= CURRENT_DATE THEN 1 END) as upcoming_events,
        COUNT(CASE WHEN featured = true THEN 1 END) as featured_events,
        COUNT(CASE WHEN booking_required = true THEN 1 END) as booking_required_events,
        COUNT(DISTINCT category) as unique_categories
      FROM events
    `);

    const stats = result.rows[0];
    
    res.json({
      data: {
        totalEvents: parseInt(stats.total_events),
        upcomingEvents: parseInt(stats.upcoming_events),
        featuredEvents: parseInt(stats.featured_events),
        bookingRequiredEvents: parseInt(stats.booking_required_events),
        uniqueCategories: parseInt(stats.unique_categories)
      }
    });

  } catch (error) {
    logger.error('Get event stats error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve event statistics'
    });
  }
});

module.exports = router;
