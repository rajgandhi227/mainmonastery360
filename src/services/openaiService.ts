// OpenAI Service for handling API calls
import { OPENAI_CONFIG } from '@/config/openai';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface TripPlanRequest {
  duration: string;
  interests: string[];
  budget: string;
  travelStyle: string;
  specialRequirements?: string;
}

export interface TripPlanResponse {
  itinerary: {
    day: number;
    title: string;
    activities: string[];
    duration: string;
    cost: string;
    tips: string[];
  }[];
  summary: {
    totalCost: string;
    bestTimeToVisit: string;
    essentialItems: string[];
    importantNotes: string[];
  };
}

class OpenAIService {

  // Generic OpenAI API call
  private async makeAPICall(messages: ChatMessage[], maxTokens?: number): Promise<string> {
    const base = (import.meta as any).env.VITE_API_URL || 'http://localhost:5000/api';
    const url = `${base}/ai/chat`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, maxTokens })
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`AI proxy error: ${response.status} ${text}`);
    }
    const data = await response.json();
    return data.content as string;
  }

  // Chat with the monastery assistant
  async chatWithAssistant(userMessage: string, conversationHistory: ChatMessage[] = []): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: OPENAI_CONFIG.systemPrompts.chatbot
      },
      ...conversationHistory,
      {
        role: 'user',
        content: userMessage
      }
    ];

    try {
      return await this.makeAPICall(messages);
    } catch (error) {
      console.error('Chat error:', error);
      throw new Error('Failed to get response from AI assistant. Please try again.');
    }
  }

  // Generate trip plan
  async generateTripPlan(request: TripPlanRequest): Promise<TripPlanResponse> {
    try {
      const base = (import.meta as any).env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${base}/ai/trip-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`AI trip plan error: ${response.status} ${text}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Trip planning error:', error);
      throw new Error('Failed to generate trip plan. Please try again.');
    }
  }

  // Get monastery information
  async getMonasteryInfo(monasteryName: string): Promise<string> {
    const prompt = `Provide detailed information about ${monasteryName} in Sikkim, India. Include:
    - History and significance
    - Architecture and cultural importance
    - Visiting hours and entry requirements
    - How to get there
    - What to expect during the visit
    - Photography policies
    - Local customs and etiquette
    - Nearby attractions
    - Best time to visit
    
    Make the information practical and helpful for tourists.`;

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: OPENAI_CONFIG.systemPrompts.monasteryGuide
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    try {
      return await this.makeAPICall(messages);
    } catch (error) {
      console.error('Monastery info error:', error);
      throw new Error('Failed to get monastery information. Please try again.');
    }
  }

  // Get travel recommendations
  async getTravelRecommendations(query: string): Promise<string> {
    const prompt = `Provide travel recommendations for Sikkim, India based on this query: "${query}"
    
    Include:
    - Specific locations and attractions
    - Best times to visit
    - Transportation options
    - Accommodation suggestions
    - Local cuisine recommendations
    - Cultural tips and etiquette
    - Budget considerations
    - Safety tips
    
    Make recommendations practical and specific to Sikkim.`;

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: OPENAI_CONFIG.systemPrompts.chatbot
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    try {
      return await this.makeAPICall(messages);
    } catch (error) {
      console.error('Travel recommendations error:', error);
      throw new Error('Failed to get travel recommendations. Please try again.');
    }
  }
}

// Export singleton instance
export const openAIService = new OpenAIService();
