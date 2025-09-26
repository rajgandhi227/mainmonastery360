const db = require('../config/database');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  try {
    console.log('Starting database migrations...');
    
    // Create tables
    const createTablesSQL = `
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Monasteries table
      CREATE TABLE IF NOT EXISTS monasteries (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        region VARCHAR(100),
        architecture VARCHAR(100),
        founded VARCHAR(50),
        altitude VARCHAR(50),
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        image_url VARCHAR(500),
        virtual_tour_available BOOLEAN DEFAULT false,
        rating DECIMAL(3, 2) DEFAULT 0,
        visitors_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Events table
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        monastery_id INTEGER REFERENCES monasteries(id),
        monastery_name VARCHAR(255),
        date DATE NOT NULL,
        time VARCHAR(50),
        category VARCHAR(100),
        duration VARCHAR(50),
        participants VARCHAR(50),
        booking_required BOOLEAN DEFAULT false,
        featured BOOLEAN DEFAULT false,
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Contact messages table
      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        category VARCHAR(100),
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Feedback table
      CREATE TABLE IF NOT EXISTS feedback (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        rating VARCHAR(50) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        message TEXT NOT NULL,
        improvements TEXT,
        status VARCHAR(50) DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Chat sessions table
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255) UNIQUE NOT NULL,
        user_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Chat messages table
      CREATE TABLE IF NOT EXISTS chat_messages (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Digital archives table
      CREATE TABLE IF NOT EXISTS archives (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        type VARCHAR(100) NOT NULL,
        file_url VARCHAR(500),
        monastery_id INTEGER REFERENCES monasteries(id),
        tags TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Create indexes for better performance
      CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
      CREATE INDEX IF NOT EXISTS idx_events_monastery ON events(monastery_id);
      CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_messages(created_at);
      CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);
      CREATE INDEX IF NOT EXISTS idx_chat_session ON chat_messages(session_id);
      CREATE INDEX IF NOT EXISTS idx_archives_type ON archives(type);
      CREATE INDEX IF NOT EXISTS idx_archives_monastery ON archives(monastery_id);
    `;

    await db.query(createTablesSQL);
    console.log('✅ Database tables created successfully');

    // Insert sample data
    await insertSampleData();
    console.log('✅ Sample data inserted successfully');

    console.log('🎉 Database migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function insertSampleData() {
  // Insert sample monasteries
  const monasteries = [
    {
      name: 'Rumtek Monastery',
      description: 'The largest monastery in Sikkim and seat of the Karmapa',
      location: 'East Sikkim',
      region: 'East Sikkim',
      architecture: 'Tibetan',
      founded: '1740s',
      altitude: '1,550m',
      latitude: 27.2756,
      longitude: 88.6122,
      virtual_tour_available: true,
      rating: 4.8,
      visitors_count: 2300
    },
    {
      name: 'Pemayangtse Monastery',
      description: 'Perfect Sublime Lotus monastery, one of the oldest in Sikkim',
      location: 'West Sikkim',
      region: 'West Sikkim',
      architecture: 'Nyingma',
      founded: '1705',
      altitude: '2,085m',
      latitude: 27.3000,
      longitude: 88.2000,
      virtual_tour_available: true,
      rating: 4.6,
      visitors_count: 1800
    },
    {
      name: 'Tashiding Monastery',
      description: 'Sacred monastery on a hilltop between Rangit and Rathong rivers',
      location: 'West Sikkim',
      region: 'West Sikkim',
      architecture: 'Nyingma',
      founded: '1641',
      altitude: '1,465m',
      latitude: 27.2500,
      longitude: 88.1500,
      virtual_tour_available: false,
      rating: 4.7,
      visitors_count: 1500
    },
    {
      name: 'Enchey Monastery',
      description: 'Beautiful monastery with stunning views of Kanchenjunga',
      location: 'Gangtok',
      region: 'East Sikkim',
      architecture: 'Gelug',
      founded: '1909',
      altitude: '1,575m',
      latitude: 27.3331,
      longitude: 88.6122,
      virtual_tour_available: true,
      rating: 4.5,
      visitors_count: 1200
    }
  ];

  for (const monastery of monasteries) {
    await db.query(`
      INSERT INTO monasteries (name, description, location, region, architecture, founded, altitude, latitude, longitude, virtual_tour_available, rating, visitors_count)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT DO NOTHING
    `, [
      monastery.name, monastery.description, monastery.location, monastery.region,
      monastery.architecture, monastery.founded, monastery.altitude, monastery.latitude,
      monastery.longitude, monastery.virtual_tour_available, monastery.rating, monastery.visitors_count
    ]);
  }

  // Insert sample events
  const events = [
    {
      name: 'Sonam Lhosar (Tamang New Year)',
      description: 'Tamang New Year celebration with ritual prayers, cultural dances (Damphu), and traditional festivities at monasteries.',
      monastery_name: 'Rumtek, Phodong Monasteries',
      date: '2025-12-31',
      time: '06:00 AM - 08:00 PM',
      category: 'Festival',
      duration: '2 days',
      participants: '400+',
      booking_required: false,
      featured: true
    },
    {
      name: 'Losar (Tibetan New Year)',
      description: 'Grand Tibetan New Year celebrations with prayer rituals, masked dances, and monastery visits. The most significant festival.',
      monastery_name: 'Rumtek, Phodong Monasteries',
      date: '2025-12-24',
      time: '06:00 AM - 08:00 PM',
      category: 'Festival',
      duration: '3 days',
      participants: '500+',
      booking_required: true,
      featured: true
    },
    {
      name: 'Bumchu Festival',
      description: 'Sacred festival involving opening of holy water vase. Water level interpreted as omen for the coming year.',
      monastery_name: 'Tashiding Monastery',
      date: '2025-12-14',
      time: '10:00 AM - 04:00 PM',
      category: 'Religious',
      duration: '1 day',
      participants: '300+',
      booking_required: true,
      featured: false
    }
  ];

  for (const event of events) {
    await db.query(`
      INSERT INTO events (name, description, monastery_name, date, time, category, duration, participants, booking_required, featured)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT DO NOTHING
    `, [
      event.name, event.description, event.monastery_name, event.date, event.time,
      event.category, event.duration, event.participants, event.booking_required, event.featured
    ]);
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { runMigrations };
