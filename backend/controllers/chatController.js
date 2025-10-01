const Chat = require('../models/Chat');
const User = require('../models/User');
const { openRouterService } = require('../services/openRouterService');
const { sanitizeInput } = require('../utils/helpers');

/**
 * Send a message and get AI response
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { message, chatId, settings = {} } = req.body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    const sanitizedMessage = sanitizeInput(message.trim());
    
    if (sanitizedMessage.length > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long. Maximum 10,000 characters allowed.'
      });
    }

    // Find or create chat
    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId });
      if (!chat) {
        return res.status(404).json({
          success: false,
          message: 'Chat not found'
        });
      }
    } else {
      // Create new chat
      chat = new Chat({
        userId,
        title: sanitizedMessage.slice(0, 50) + (sanitizedMessage.length > 50 ? '...' : ''),
        settings: {
          model: settings.model || process.env.OPENROUTER_MODEL || 'openai/gpt-3.5-turbo',
          temperature: settings.temperature || 0.7,
          maxTokens: settings.maxTokens || 1000,
          systemPrompt: settings.systemPrompt || 'You are a helpful AI assistant.'
        }
      });
    }

    // Add user message
    const userMessage = chat.addMessage('user', sanitizedMessage);
    
    // Prepare messages for AI with system prompt
    const aiMessages = [];
    
    if (chat.settings.systemPrompt) {
      aiMessages.push({
        role: 'system',
        content: chat.settings.systemPrompt
      });
    }
    
    // Add conversation history (last 20 messages to stay within token limits)
    const recentMessages = chat.messages.slice(-20).map(msg => ({
      role: msg.role === 'system' ? 'system' : msg.role,
      content: msg.content
    }));
    
    aiMessages.push(...recentMessages);

    // Get AI response
    const startTime = Date.now();
    
    try {
      const aiResponse = await openRouterService.createChatCompletion(aiMessages, {
        model: chat.settings.model,
        temperature: chat.settings.temperature,
        maxTokens: chat.settings.maxTokens,
        userId: userId
      });

      // Add AI response message
      const assistantMessage = chat.addMessage(
        'assistant', 
        aiResponse.content,
        {
          model: aiResponse.model,
          tokens: aiResponse.tokens,
          processingTime: aiResponse.metadata.processingTime,
          temperature: aiResponse.metadata.temperature,
          maxTokens: aiResponse.metadata.maxTokens
        }
      );

      // Save chat
      await chat.save();

      // Update user stats
      const user = await User.findById(userId);
      if (user) {
        await user.incrementStats('totalMessages', 2); // user + assistant message
        await user.incrementStats('tokensUsed', aiResponse.tokens.total);
        
        if (!chatId) {
          await user.incrementStats('totalChats', 1);
        }
      }

      res.status(200).json({
        success: true,
        message: 'Message sent successfully',
        data: {
          chat: {
            id: chat._id,
            title: chat.title,
            messages: chat.messages.slice(-10), // Return only last 10 messages
            settings: chat.settings,
            stats: chat.stats,
            createdAt: chat.createdAt,
            updatedAt: chat.updatedAt
          },
          latestMessage: assistantMessage,
          tokens: aiResponse.tokens,
          processingTime: Date.now() - startTime
        }
      });

    } catch (aiError) {
      console.error('AI Service Error:', aiError);
      
      // Still save the user message even if AI fails
      await chat.save();
      
      res.status(500).json({
        success: false,
        message: aiError.message || 'Failed to get AI response',
        data: {
          chat: {
            id: chat._id,
            title: chat.title,
            messages: chat.messages,
            settings: chat.settings
          }
        }
      });
    }

  } catch (error) {
    console.error('Send message error:', error);
    next(error);
  }
};

/**
 * Get chat history for user
 */
exports.getHistory = async (req, res, next) => {
  try {
    const userId = req.userId;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
    const archived = req.query.archived === 'true';
    const search = req.query.search;

    let query = { userId };
    
    if (archived !== undefined) {
      query.isArchived = archived;
    }

    let chatQuery = Chat.find(query);

    // Search functionality
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { tags: { $in: [searchRegex] } }
      ];
    }

    const totalChats = await Chat.countDocuments(query);
    const totalPages = Math.ceil(totalChats / limit);

    const chats = await chatQuery
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title description stats tags isArchived createdAt updatedAt')
      .lean();

    res.status(200).json({
      success: true,
      message: 'Chat history retrieved successfully',
      data: {
        chats,
        pagination: {
          currentPage: page,
          totalPages,
          totalChats,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get history error:', error);
    next(error);
  }
};

/**
 * Get specific chat with full messages
 */
exports.getChat = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    const chat = await Chat.findOne({ _id: chatId, userId })
      .populate('userId', 'name email')
      .lean();

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Chat retrieved successfully',
      data: { chat }
    });

  } catch (error) {
    console.error('Get chat error:', error);
    next(error);
  }
};

/**
 * Update chat settings
 */
exports.updateChat = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    const { title, description, settings, tags } = req.body;

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Update fields
    if (title !== undefined) chat.title = sanitizeInput(title).slice(0, 100);
    if (description !== undefined) chat.description = sanitizeInput(description).slice(0, 500);
    if (tags !== undefined && Array.isArray(tags)) {
      chat.tags = tags.map(tag => sanitizeInput(tag).slice(0, 30)).filter(Boolean);
    }
    if (settings && typeof settings === 'object') {
      if (settings.model) chat.settings.model = settings.model;
      if (settings.temperature !== undefined) chat.settings.temperature = Math.max(0, Math.min(2, settings.temperature));
      if (settings.maxTokens !== undefined) chat.settings.maxTokens = Math.max(100, Math.min(4000, settings.maxTokens));
      if (settings.systemPrompt !== undefined) chat.settings.systemPrompt = sanitizeInput(settings.systemPrompt).slice(0, 2000);
    }

    await chat.save();

    res.status(200).json({
      success: true,
      message: 'Chat updated successfully',
      data: { chat }
    });

  } catch (error) {
    console.error('Update chat error:', error);
    next(error);
  }
};

/**
 * Delete a specific message
 */
exports.deleteMessage = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { chatId, messageId } = req.params;

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    const messageExists = chat.messages.some(msg => msg._id.toString() === messageId);
    
    if (!messageExists) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await chat.removeMessage(messageId);

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    next(error);
  }
};

/**
 * Delete entire chat
 */
exports.deleteChat = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    const result = await Chat.findOneAndDelete({ _id: chatId, userId });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Update user stats
    const user = await User.findById(userId);
    if (user) {
      await user.incrementStats('totalChats', -1);
      await user.incrementStats('totalMessages', -result.messages.length);
    }

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully'
    });

  } catch (error) {
    console.error('Delete chat error:', error);
    next(error);
  }
};

/**
 * Clear all chat history
 */
exports.clearHistory = async (req, res, next) => {
  try {
    const userId = req.userId;

    const result = await Chat.deleteMany({ userId });

    // Reset user stats
    const user = await User.findById(userId);
    if (user) {
      user.stats.totalChats = 0;
      user.stats.totalMessages = 0;
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} chats deleted successfully`
    });

  } catch (error) {
    console.error('Clear history error:', error);
    next(error);
  }
};

/**
 * Archive/unarchive chat
 */
exports.toggleArchive = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    const chat = await Chat.findOne({ _id: chatId, userId });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    if (chat.isArchived) {
      await chat.unarchive();
    } else {
      await chat.archive();
    }

    res.status(200).json({
      success: true,
      message: `Chat ${chat.isArchived ? 'archived' : 'unarchived'} successfully`,
      data: { isArchived: chat.isArchived }
    });

  } catch (error) {
    console.error('Toggle archive error:', error);
    next(error);
  }
};
