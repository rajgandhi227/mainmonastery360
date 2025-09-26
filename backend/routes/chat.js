const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Custom AI responses for monastery-related queries
const getAIResponse = (userMessage, conversationHistory = []) => {
  const message = userMessage.toLowerCase();
  
  // Monastery information responses
  if (message.includes('rumtek') || message.includes('karmapa')) {
    return "Rumtek Monastery is the largest monastery in Sikkim and serves as the seat of the Karmapa. It's located in East Sikkim at an altitude of 1,550m. The monastery features stunning Tibetan architecture and offers virtual tours. It was established in the 1740s and is a significant center for Kagyu Buddhism.";
  }
  
  if (message.includes('pemayangtse') || message.includes('nyingma')) {
    return "Pemayangtse Monastery is one of the oldest and most important monasteries in Sikkim, founded in 1705. Located in West Sikkim at 2,085m altitude, it follows the Nyingma tradition. The monastery is known for its beautiful architecture and houses many ancient manuscripts and artifacts.";
  }
  
  if (message.includes('tashiding') || message.includes('sacred')) {
    return "Tashiding Monastery is a sacred monastery located on a hilltop between the Rangit and Rathong rivers in West Sikkim. Founded in 1641, it's one of the most spiritually significant monasteries in Sikkim. The monastery is known for its annual Bumchu festival where the holy water level is interpreted as an omen for the coming year.";
  }
  
  if (message.includes('enchey') || message.includes('gangtok')) {
    return "Enchey Monastery is a beautiful Gelug monastery located in Gangtok, the capital of Sikkim. Built in 1909 at 1,575m altitude, it offers stunning views of Mount Kanchenjunga. The monastery is known for its peaceful atmosphere and is easily accessible for visitors.";
  }
  
  // Festival and event information
  if (message.includes('losar') || message.includes('tibetan new year')) {
    return "Losar is the Tibetan New Year, one of the most important festivals in Sikkim. It's celebrated with grand prayer rituals, masked dances (Chaam), and monastery visits. The festival typically lasts for 3 days and is marked by colorful celebrations, traditional food, and community gatherings.";
  }
  
  if (message.includes('sonam lhosar') || message.includes('tamang')) {
    return "Sonam Lhosar is the Tamang New Year celebration, featuring ritual prayers, cultural dances (Damphu), and traditional festivities. It's celebrated at monasteries like Rumtek and Phodong, with the community coming together for prayers and cultural performances.";
  }
  
  if (message.includes('bumchu') || message.includes('holy water')) {
    return "Bumchu Festival is a sacred religious festival held at Tashiding Monastery. It involves the opening of a holy water vase, and the water level is interpreted as an omen for the coming year. This is a very significant religious event for the local Buddhist community.";
  }
  
  if (message.includes('saga dawa') || message.includes('buddha')) {
    return "Saga Dawa is the holiest month in Tibetan Buddhism, marking Buddha's birth, enlightenment, and parinirvana. It's celebrated across monasteries in Sikkim with special ceremonies, merit-making activities, and increased religious observances throughout the month.";
  }
  
  // General monastery information
  if (message.includes('monastery') || message.includes('monasteries')) {
    return "Sikkim is home to many beautiful Buddhist monasteries, each with its own unique history and significance. The major monasteries include Rumtek (largest), Pemayangtse (oldest), Tashiding (most sacred), and Enchey (in Gangtok). Each monastery offers different experiences - some have virtual tours, others are known for specific festivals or spiritual practices.";
  }
  
  if (message.includes('visit') || message.includes('travel') || message.includes('tour')) {
    return "Visiting Sikkim's monasteries is a wonderful spiritual and cultural experience. Most monasteries are open to visitors, though some may require advance booking for special events. The best time to visit is during festivals like Losar, Saga Dawa, or Sonam Lhosar. Remember to dress modestly and be respectful of the religious environment.";
  }
  
  if (message.includes('architecture') || message.includes('design')) {
    return "Sikkim's monasteries showcase various architectural styles including Tibetan, Nyingma, Gelug, and Kagyu traditions. Each monastery has unique features - from the golden stupa at Rumtek to the ancient manuscripts at Pemayangtse. The architecture reflects the rich Buddhist heritage and cultural influences from Tibet and other Himalayan regions.";
  }
  
  if (message.includes('history') || message.includes('founded')) {
    return "Sikkim's monasteries have a rich history dating back centuries. Some of the oldest include Tashiding (1641) and Pemayangtse (1705). These monasteries were established by various Buddhist masters and have played crucial roles in preserving Buddhist teachings, culture, and traditions in the region.";
  }
  
  // Default responses for general queries
  if (message.includes('hello') || message.includes('hi') || message.includes('greetings')) {
    return "Namaste! Welcome to Monastery 360. I'm here to help you learn about Sikkim's beautiful monasteries, their history, festivals, and cultural significance. Feel free to ask me about specific monasteries, events, or anything related to Buddhist heritage in Sikkim.";
  }
  
  if (message.includes('help') || message.includes('what can you do')) {
    return "I can help you with information about Sikkim's monasteries, their history, architecture, festivals, and cultural significance. You can ask me about specific monasteries like Rumtek, Pemayangtse, Tashiding, or Enchey. I can also tell you about festivals like Losar, Saga Dawa, or Bumchu. What would you like to know?";
  }
  
  // Fallback response
  return "Thank you for your question about Sikkim's monasteries. While I have extensive knowledge about the major monasteries like Rumtek, Pemayangtse, Tashiding, and Enchey, as well as festivals like Losar and Saga Dawa, I'd be happy to help you with more specific information. Could you please provide more details about what you'd like to know?";
};

// Chat endpoint
router.post('/', [
  body('messages').isArray().withMessage('Messages must be an array'),
  body('messages.*.role').isIn(['user', 'assistant']).withMessage('Invalid message role'),
  body('messages.*.content').isString().notEmpty().withMessage('Message content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { messages, sessionId } = req.body;
    
    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const userMessage = messages[messages.length - 1];
    if (userMessage.role !== 'user') {
      return res.status(400).json({ error: 'Last message must be from user' });
    }

    // Generate AI response
    const aiResponse = getAIResponse(userMessage.content, messages.slice(0, -1));
    
    // Store conversation in database if sessionId provided
    if (sessionId) {
      try {
        // Store user message
        await db.query(
          'INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)',
          [sessionId, 'user', userMessage.content]
        );
        
        // Store AI response
        await db.query(
          'INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)',
          [sessionId, 'assistant', aiResponse]
        );
      } catch (dbError) {
        logger.error('Failed to store chat messages:', dbError);
        // Continue with response even if database storage fails
      }
    }

    // Return response in OpenAI format for compatibility
    res.json({
      choices: [{
        message: {
          role: 'assistant',
          content: aiResponse
        },
        finish_reason: 'stop'
      }],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    });

  } catch (error) {
    logger.error('Chat endpoint error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to process chat request'
    });
  }
});

// Get chat history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const result = await db.query(
      'SELECT role, content, created_at FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId]
    );

    res.json({
      sessionId,
      messages: result.rows
    });

  } catch (error) {
    logger.error('Get chat history error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve chat history'
    });
  }
});

// Create new chat session
router.post('/session', async (req, res) => {
  try {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await db.query(
      'INSERT INTO chat_sessions (session_id) VALUES ($1)',
      [sessionId]
    );

    res.json({
      sessionId,
      message: 'Chat session created successfully'
    });

  } catch (error) {
    logger.error('Create chat session error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to create chat session'
    });
  }
});

module.exports = router;
