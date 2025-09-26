const express = require('express');
const { query, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Get all archives with optional filtering
router.get('/', [
  query('type').optional().isString(),
  query('monastery_id').optional().isInt(),
  query('tag').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { type, monastery_id, tag, limit = 50, offset = 0 } = req.query;
    
    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (type) {
      paramCount++;
      whereConditions.push(`type = $${paramCount}`);
      queryParams.push(type);
    }

    if (monastery_id) {
      paramCount++;
      whereConditions.push(`monastery_id = $${paramCount}`);
      queryParams.push(parseInt(monastery_id));
    }

    if (tag) {
      paramCount++;
      whereConditions.push(`$${paramCount} = ANY(tags)`);
      queryParams.push(tag);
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
        a.id, a.title, a.description, a.type, a.file_url, 
        a.monastery_id, a.tags, a.created_at, a.updated_at,
        m.name as monastery_name
      FROM archives a
      LEFT JOIN monasteries m ON a.monastery_id = m.id
      ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const result = await db.query(query, queryParams);
    
    // Get total count for pagination
    const countQuery = `SELECT COUNT(*) FROM archives a ${whereClause}`;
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
    logger.error('Get archives error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archives'
    });
  }
});

// Get single archive by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ error: 'Valid archive ID is required' });
    }

    const result = await db.query(`
      SELECT 
        a.*, m.name as monastery_name
      FROM archives a
      LEFT JOIN monasteries m ON a.monastery_id = m.id
      WHERE a.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Archive not found' });
    }

    res.json({
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Get archive error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archive'
    });
  }
});

// Search archives
router.get('/search/:query', async (req, res) => {
  try {
    const { query: searchQuery } = req.params;
    const { limit = 20 } = req.query;
    
    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const result = await db.query(`
      SELECT 
        a.id, a.title, a.description, a.type, a.file_url, 
        a.monastery_id, a.tags, a.created_at,
        m.name as monastery_name
      FROM archives a
      LEFT JOIN monasteries m ON a.monastery_id = m.id
      WHERE 
        a.title ILIKE $1 OR 
        a.description ILIKE $1 OR 
        a.type ILIKE $1 OR
        $2 = ANY(a.tags)
      ORDER BY 
        CASE 
          WHEN a.title ILIKE $1 THEN 1
          WHEN a.description ILIKE $1 THEN 2
          ELSE 3
        END,
        a.created_at DESC
      LIMIT $3
    `, [`%${searchQuery}%`, searchQuery, parseInt(limit)]);

    res.json({
      data: result.rows,
      query: searchQuery,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Search archives error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to search archives'
    });
  }
});

// Get archives by type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { limit = 20 } = req.query;
    
    const result = await db.query(`
      SELECT 
        a.id, a.title, a.description, a.type, a.file_url, 
        a.monastery_id, a.tags, a.created_at,
        m.name as monastery_name
      FROM archives a
      LEFT JOIN monasteries m ON a.monastery_id = m.id
      WHERE a.type = $1
      ORDER BY a.created_at DESC
      LIMIT $2
    `, [type, parseInt(limit)]);

    res.json({
      data: result.rows,
      type,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get archives by type error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archives by type'
    });
  }
});

// Get archives by monastery
router.get('/monastery/:monasteryId', async (req, res) => {
  try {
    const { monasteryId } = req.params;
    const { limit = 20 } = req.query;
    
    if (!monasteryId || isNaN(parseInt(monasteryId))) {
      return res.status(400).json({ error: 'Valid monastery ID is required' });
    }
    
    const result = await db.query(`
      SELECT 
        a.id, a.title, a.description, a.type, a.file_url, 
        a.monastery_id, a.tags, a.created_at,
        m.name as monastery_name
      FROM archives a
      LEFT JOIN monasteries m ON a.monastery_id = m.id
      WHERE a.monastery_id = $1
      ORDER BY a.created_at DESC
      LIMIT $2
    `, [parseInt(monasteryId), parseInt(limit)]);

    res.json({
      data: result.rows,
      monasteryId: parseInt(monasteryId),
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Get archives by monastery error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archives by monastery'
    });
  }
});

// Get archive types
router.get('/types/list', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT type, COUNT(*) as count
      FROM archives
      GROUP BY type
      ORDER BY type
    `);

    res.json({
      data: result.rows
    });

  } catch (error) {
    logger.error('Get archive types error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archive types'
    });
  }
});

// Get archive tags
router.get('/tags/list', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT unnest(tags) as tag, COUNT(*) as count
      FROM archives
      WHERE tags IS NOT NULL AND array_length(tags, 1) > 0
      GROUP BY tag
      ORDER BY count DESC, tag
    `);

    res.json({
      data: result.rows
    });

  } catch (error) {
    logger.error('Get archive tags error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archive tags'
    });
  }
});

// Get archive statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_archives,
        COUNT(DISTINCT type) as unique_types,
        COUNT(DISTINCT monastery_id) as monasteries_with_archives,
        COUNT(CASE WHEN file_url IS NOT NULL THEN 1 END) as archives_with_files,
        COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as today_archives
      FROM archives
    `);

    const stats = result.rows[0];
    
    res.json({
      data: {
        totalArchives: parseInt(stats.total_archives),
        uniqueTypes: parseInt(stats.unique_types),
        monasteriesWithArchives: parseInt(stats.monasteries_with_archives),
        archivesWithFiles: parseInt(stats.archives_with_files),
        todayArchives: parseInt(stats.today_archives)
      }
    });

  } catch (error) {
    logger.error('Get archive stats error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve archive statistics'
    });
  }
});

module.exports = router;
