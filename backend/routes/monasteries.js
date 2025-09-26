const express = require('express');
const { query, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Get all monasteries with optional filtering
router.get('/', [
  query('region').optional().isString(),
  query('architecture').optional().isString(),
  query('featured').optional().isBoolean(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { region, architecture, featured, limit = 50, offset = 0 } = req.query;
    
    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (region) {
      paramCount++;
      whereConditions.push(`region = $${paramCount}`);
      queryParams.push(region);
    }

    if (architecture) {
      paramCount++;
      whereConditions.push(`architecture = $${paramCount}`);
      queryParams.push(architecture);
    }

    if (featured === 'true') {
      paramCount++;
      whereConditions.push(`rating >= $${paramCount}`);
      queryParams.push(4.5);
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
        id, name, description, location, region, architecture, 
        founded, altitude, latitude, longitude, image_url, 
        virtual_tour_available, rating, visitors_count,
        created_at, updated_at
      FROM monasteries 
      ${whereClause}
      ORDER BY rating DESC, visitors_count DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const result = await db.query(query, queryParams);
    
    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) FROM monasteries ${whereClause}`;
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
    logger.error('Get monasteries error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve monasteries'
    });
  }
});

// Get single monastery by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid monastery ID is required' });
    }

    const result = await db.query(
      'SELECT * FROM monasteries WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Monastery not found' });
    }

    res.json({
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Get monastery error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve monastery'
    });
  }
});

// Search monasteries
router.get('/search/:query', async (req, res) => {
  try {
    const { query: searchQuery } = req.params;
    const { limit = 20 } = req.query;
    
    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const result = await db.query(`
      SELECT 
        id, name, description, location, region, architecture, 
        founded, altitude, rating, visitors_count, virtual_tour_available
      FROM monasteries 
      WHERE 
        name ILIKE $1 OR 
        description ILIKE $1 OR 
        location ILIKE $1 OR 
        region ILIKE $1
      ORDER BY 
        CASE 
          WHEN name ILIKE $1 THEN 1
          WHEN description ILIKE $1 THEN 2
          ELSE 3
        END,
        rating DESC
      LIMIT $2
    `, [`%${searchQuery}%`, parseInt(limit)]);

    res.json({
      data: result.rows,
      query: searchQuery,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Search monasteries error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to search monasteries'
    });
  }
});

// Get monasteries by region
router.get('/region/:region', async (req, res) => {
  try {
    const { region } = req.params;
    const { limit = 20 } = req.query;
    
    const result = await db.query(`
      SELECT 
        id, name, description, location, architecture, 
        founded, altitude, rating, visitors_count, virtual_tour_available
      FROM monasteries 
      WHERE region = $1
      ORDER BY rating DESC, visitors_count DESC
      LIMIT $2
    `, [region, parseInt(limit)]);

    res.json({
      data: result.rows,
      region,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get monasteries by region error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve monasteries by region'
    });
  }
});

// Get featured monasteries
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const result = await db.query(`
      SELECT 
        id, name, description, location, region, architecture, 
        founded, altitude, rating, visitors_count, virtual_tour_available,
        image_url
      FROM monasteries 
      WHERE rating >= 4.5
      ORDER BY rating DESC, visitors_count DESC
      LIMIT $1
    `, [parseInt(limit)]);

    res.json({
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get featured monasteries error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve featured monasteries'
    });
  }
});

// Get monastery statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_monasteries,
        AVG(rating) as average_rating,
        SUM(visitors_count) as total_visitors,
        COUNT(CASE WHEN virtual_tour_available = true THEN 1 END) as virtual_tours_available,
        COUNT(CASE WHEN rating >= 4.5 THEN 1 END) as featured_count
      FROM monasteries
    `);

    const stats = result.rows[0];
    
    res.json({
      data: {
        totalMonasteries: parseInt(stats.total_monasteries),
        averageRating: parseFloat(stats.average_rating).toFixed(1),
        totalVisitors: parseInt(stats.total_visitors),
        virtualToursAvailable: parseInt(stats.virtual_tours_available),
        featuredCount: parseInt(stats.featured_count)
      }
    });

  } catch (error) {
    logger.error('Get monastery stats error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve monastery statistics'
    });
  }
});

module.exports = router;
