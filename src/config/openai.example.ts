// OpenAI Configuration Example
// Copy this file to openai.ts and add your actual API key

const OPENAI_CREDENTIALS = {
  // Your OpenAI API Key - Get this from https://platform.openai.com/api-keys
  apiKey: "YOUR_OPENAI_API_KEY_HERE",
  
  // API Configuration
  baseURL: "https://api.openai.com/v1",
  model: "gpt-4o-mini", // Using GPT-4o-mini for better performance and cost efficiency
  maxTokens: 2000,
  temperature: 0.7
};

// Secure OpenAI configuration class
class SecureOpenAIConfig {
  private static instance: SecureOpenAIConfig;
  private credentials: typeof OPENAI_CREDENTIALS;

  private constructor() {
    this.credentials = OPENAI_CREDENTIALS;
  }

  public static getInstance(): SecureOpenAIConfig {
    if (!SecureOpenAIConfig.instance) {
      SecureOpenAIConfig.instance = new SecureOpenAIConfig();
    }
    return SecureOpenAIConfig.instance;
  }

  // Get API key
  public getApiKey(): string {
    return this.credentials.apiKey;
  }

  // Get base URL
  public getBaseURL(): string {
    return this.credentials.baseURL;
  }

  // Get model
  public getModel(): string {
    return this.credentials.model;
  }

  // Get max tokens
  public getMaxTokens(): number {
    return this.credentials.maxTokens;
  }

  // Get temperature
  public getTemperature(): number {
    return this.credentials.temperature;
  }

  // Validate credentials
  public validateCredentials(): boolean {
    return (
      this.credentials.apiKey !== "YOUR_OPENAI_API_KEY_HERE" &&
      this.credentials.apiKey.length > 0 &&
      this.credentials.apiKey.startsWith("sk-")
    );
  }

  // Get all configuration
  public getConfig() {
    if (!this.validateCredentials()) {
      throw new Error('OpenAI API credentials not properly configured.');
    }
    
    return {
      apiKey: this.credentials.apiKey,
      baseURL: this.credentials.baseURL,
      model: this.credentials.model,
      maxTokens: this.credentials.maxTokens,
      temperature: this.credentials.temperature
    };
  }

  // Update configuration (for runtime updates if needed)
  public updateConfig(newConfig: Partial<typeof OPENAI_CREDENTIALS>) {
    this.credentials = { ...this.credentials, ...newConfig };
  }
}

// Export singleton instance
export const secureOpenAIConfig = SecureOpenAIConfig.getInstance();

// Export configuration constants
export const OPENAI_CONFIG = {
  // Chat system prompts
  systemPrompts: {
    chatbot: `You are a helpful assistant for Monastery 360, a digital heritage platform for Sikkim's monasteries. You help visitors with information about:
    - Sikkim's monasteries and their history
    - Travel planning and navigation
    - Cultural information and traditions
    - Local attractions and activities
    - Practical travel advice
    
    Always be helpful, accurate, and respectful of the local culture. If you don't know something specific about Sikkim or its monasteries, say so and suggest where they might find more information.`,
    
    tripPlanner: `You are an expert travel planner specializing in Sikkim, India. You help create detailed, practical travel itineraries for visiting Sikkim's monasteries and cultural sites. 
    
    Consider:
    - Travel time between locations
    - Best times to visit each monastery
    - Local transportation options
    - Weather and seasonal considerations
    - Cultural etiquette and dress codes
    - Accommodation recommendations
    - Local cuisine and dining options
    
    Provide realistic, detailed itineraries with specific timings, costs, and practical advice.`,
    
    monasteryGuide: `You are a knowledgeable guide about Sikkim's monasteries. You provide detailed information about:
    - Monastery history and significance
    - Architecture and cultural importance
    - Visiting hours and entry requirements
    - Photography policies
    - Local customs and etiquette
    - Nearby attractions and activities
    
    Always emphasize the spiritual and cultural significance of these sacred places.`
  },
  
  // Response settings
  responseSettings: {
    maxRetries: 3,
    timeout: 30000, // 30 seconds
    retryDelay: 1000 // 1 second
  }
};

// Validation function
export const validateOpenAIConfig = (): boolean => {
  return secureOpenAIConfig.validateCredentials();
};

// Get configuration with validation
export const getOpenAIConfig = () => {
  return secureOpenAIConfig.getConfig();
};