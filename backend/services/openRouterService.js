const axios = require('axios');

class OpenRouterService {
  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    this.baseURL = 'https://openrouter.ai/api/v1';
    this.defaultModel = process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-turbo';
    this.timeout = 30000; // 30 seconds
    this.maxRetries = 3;
    
    if (!this.apiKey) {
      throw new Error('OpenRouter API key is required. Please set OPENROUTER_API_KEY in your .env file.');
    }
  }

  /**
   * Send chat completion request to OpenRouter API
   * @param {Array} messages - Array of message objects
   * @param {Object} options - Configuration options
   * @returns {Promise<Object>} API response
   */
  async createChatCompletion(messages, options = {}) {
    const {
      model = this.defaultModel,
      temperature = 0.7,
      maxTokens = 1000,
      stream = false,
      userId = null
    } = options;

    const requestData = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream
    };

    const headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3001',
      'X-Title': 'AI Chatbot Application'
    };

    const startTime = Date.now();

    try {
      const response = await this.makeRequest('/chat/completions', requestData, headers);
      const processingTime = Date.now() - startTime;

      // Extract response data
      const choice = response.data.choices?.[0];
      if (!choice) {
        throw new Error('No response choice received from OpenRouter API');
      }

      const content = choice.message?.content;
      if (!content) {
        throw new Error('No content in API response');
      }

      // Calculate token usage
      const usage = response.data.usage || {};
      const tokens = {
        input: usage.prompt_tokens || 0,
        output: usage.completion_tokens || 0,
        total: usage.total_tokens || 0
      };

      return {
        content: content.trim(),
        model: response.data.model || model,
        tokens,
        metadata: {
          processingTime,
          temperature,
          maxTokens,
          finishReason: choice.finish_reason
        },
        raw: response.data
      };

    } catch (error) {
      console.error('OpenRouter API Error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        processingTime: Date.now() - startTime
      });

      throw this.handleApiError(error);
    }
  }

  /**
   * Make HTTP request with retry logic
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} headers - Request headers
   * @returns {Promise<Object>} Response
   */
  async makeRequest(endpoint, data, headers, retryCount = 0) {
    try {
      const response = await axios.post(`${this.baseURL}${endpoint}`, data, {
        headers,
        timeout: this.timeout,
        validateStatus: (status) => status < 500 // Only retry on 5xx errors
      });

      if (response.status >= 400) {
        throw new Error(`HTTP ${response.status}: ${response.data?.error?.message || 'Unknown error'}`);
      }

      return response;

    } catch (error) {
      // Retry logic for network errors and 5xx errors
      if (retryCount < this.maxRetries && this.shouldRetry(error)) {
        const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
        console.log(`Retrying OpenRouter request in ${delay}ms (attempt ${retryCount + 1}/${this.maxRetries})`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.makeRequest(endpoint, data, headers, retryCount + 1);
      }

      throw error;
    }
  }

  /**
   * Determine if request should be retried
   * @param {Error} error - Error object
   * @returns {boolean} Should retry
   */
  shouldRetry(error) {
    // Retry on network errors
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return true;
    }

    // Retry on 5xx server errors
    if (error.response && error.response.status >= 500) {
      return true;
    }

    // Retry on rate limiting (429)
    if (error.response && error.response.status === 429) {
      return true;
    }

    return false;
  }

  /**
   * Handle and format API errors
   * @param {Error} error - Original error
   * @returns {Error} Formatted error
   */
  handleApiError(error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      switch (status) {
        case 400:
          return new Error(`Invalid request: ${errorData?.error?.message || 'Bad request'}`);
        case 401:
          return new Error('Invalid API key. Please check your OpenRouter API key.');
        case 403:
          return new Error('Access forbidden. Please check your API permissions.');
        case 404:
          return new Error('Model not found. Please check the model name.');
        case 429:
          return new Error('Rate limit exceeded. Please try again later.');
        case 500:
        case 502:
        case 503:
        case 504:
          return new Error('OpenRouter service is temporarily unavailable. Please try again later.');
        default:
          return new Error(`OpenRouter API error (${status}): ${errorData?.error?.message || 'Unknown error'}`);
      }
    }

    if (error.code === 'ETIMEDOUT') {
      return new Error('Request timeout. The AI service took too long to respond.');
    }

    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      return new Error('Unable to connect to OpenRouter API. Please check your internet connection.');
    }

    return new Error(`AI service error: ${error.message}`);
  }

  /**
   * Get available models from OpenRouter
   * @returns {Promise<Array>} List of available models
   */
  async getModels() {
    try {
      const response = await axios.get(`${this.baseURL}/models`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Failed to fetch models:', error.message);
      return [];
    }
  }

  /**
   * Validate message format
   * @param {Array} messages - Messages to validate
   * @returns {boolean} Is valid
   */
  validateMessages(messages) {
    if (!Array.isArray(messages) || messages.length === 0) {
      return false;
    }

    return messages.every(msg => 
      msg.role && 
      msg.content && 
      ['system', 'user', 'assistant'].includes(msg.role) &&
      typeof msg.content === 'string' &&
      msg.content.trim().length > 0
    );
  }

  /**
   * Format messages for API
   * @param {Array} messages - Raw messages
   * @returns {Array} Formatted messages
   */
  formatMessages(messages) {
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content.trim()
    }));
  }

  /**
   * Count tokens in text (approximate)
   * @param {string} text - Text to count
   * @returns {number} Approximate token count
   */
  estimateTokens(text) {
    // Rough estimation: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4);
  }
}

// Create singleton instance
const openRouterService = new OpenRouterService();

module.exports = {
  openRouterService,
  OpenRouterService
};
