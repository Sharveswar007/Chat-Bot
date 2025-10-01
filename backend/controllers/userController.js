const User = require('../models/User');
const Chat = require('../models/Chat');
const { sanitizeInput } = require('../utils/helpers');
const bcrypt = require('bcryptjs');

/**
 * Get user profile with stats
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get additional stats
    const [totalChats, totalMessages] = await Promise.all([
      Chat.countDocuments({ userId: req.userId }),
      Chat.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: null, totalMessages: { $sum: { $size: '$messages' } } } }
      ])
    ]);

    // Update user stats if they're outdated
    const actualTotalMessages = totalMessages[0]?.totalMessages || 0;
    if (user.stats.totalChats !== totalChats || user.stats.totalMessages !== actualTotalMessages) {
      user.stats.totalChats = totalChats;
      user.stats.totalMessages = actualTotalMessages;
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { name, email, avatar, preferences } = req.body;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate and update fields
    if (name !== undefined) {
      const sanitizedName = sanitizeInput(name.trim());
      if (sanitizedName.length < 2 || sanitizedName.length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 2 and 50 characters'
        });
      }
      user.name = sanitizedName;
    }

    if (email !== undefined) {
      const sanitizedEmail = sanitizeInput(email.trim().toLowerCase());
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      if (!emailRegex.test(sanitizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address'
        });
      }

      // Check if email is already taken by another user
      const existingUser = await User.findOne({ email: sanitizedEmail, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Email is already registered'
        });
      }

      user.email = sanitizedEmail;
    }

    if (avatar !== undefined) {
      user.avatar = avatar ? sanitizeInput(avatar) : null;
    }

    if (preferences && typeof preferences === 'object') {
      if (preferences.theme && ['light', 'dark', 'auto'].includes(preferences.theme)) {
        user.preferences.theme = preferences.theme;
      }
      
      if (preferences.language && typeof preferences.language === 'string') {
        const validLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko'];
        if (validLanguages.includes(preferences.language)) {
          user.preferences.language = preferences.language;
        }
      }
      
      if (preferences.aiModel && typeof preferences.aiModel === 'string') {
        const validModels = ['openai/gpt-3.5-turbo', 'openai/gpt-4', 'anthropic/claude-3', 'meta-llama/llama-2-70b'];
        if (validModels.includes(preferences.aiModel)) {
          user.preferences.aiModel = preferences.aiModel;
        }
      }
      
      if (preferences.maxTokens !== undefined) {
        const maxTokens = parseInt(preferences.maxTokens);
        if (maxTokens >= 100 && maxTokens <= 4000) {
          user.preferences.maxTokens = maxTokens;
        }
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    next(error);
  }
};

/**
 * Change user password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    // Get user with password
    const user = await User.findByEmailWithPassword(userId);
    if (!user) {
      const userById = await User.findById(userId).select('+password');
      if (!userById) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      user = userById;
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash and save new password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    user.password = await bcrypt.hash(newPassword, saltRounds);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    next(error);
  }
};

/**
 * Get user dashboard stats
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.userId;

    // Get comprehensive stats
    const [user, recentChats, statsAgg, monthlyStats] = await Promise.all([
      User.findById(userId).select('-password'),
      Chat.findRecentByUser(userId, 5),
      Chat.aggregate([
        { $match: { userId: user._id } },
        {
          $group: {
            _id: null,
            totalChats: { $sum: 1 },
            totalMessages: { $sum: { $size: '$messages' } },
            totalTokens: { $sum: '$stats.totalTokens' },
            avgMessagesPerChat: { $avg: { $size: '$messages' } }
          }
        }
      ]),
      Chat.aggregate([
        { 
          $match: { 
            userId: user._id,
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            chatsCreated: { $sum: 1 },
            messagesCount: { $sum: { $size: '$messages' } }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    const stats = statsAgg[0] || {
      totalChats: 0,
      totalMessages: 0,
      totalTokens: 0,
      avgMessagesPerChat: 0
    };

    res.status(200).json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: {
        user: user.getPublicProfile(),
        stats: {
          ...stats,
          avgMessagesPerChat: Math.round(stats.avgMessagesPerChat || 0)
        },
        recentChats,
        monthlyStats,
        summary: {
          activeChats: recentChats.length,
          totalChats: stats.totalChats,
          totalMessages: stats.totalMessages,
          tokensUsed: stats.totalTokens
        }
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    next(error);
  }
};

/**
 * Delete user account and all associated data
 */
exports.deleteAccount = async (req, res, next) => {
  try {
    const userId = req.userId;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to delete account'
      });
    }

    // Get user with password
    const user = await User.findById(userId).select('+password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password'
      });
    }

    // Delete all user data
    await Promise.all([
      Chat.deleteMany({ userId }),
      User.findByIdAndDelete(userId)
    ]);

    res.status(200).json({
      success: true,
      message: 'Account and all associated data deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    next(error);
  }
};

/**
 * Export user data
 */
exports.exportData = async (req, res, next) => {
  try {
    const userId = req.userId;

    const [user, chats] = await Promise.all([
      User.findById(userId).select('-password'),
      Chat.find({ userId }).lean()
    ]);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const exportData = {
      user: user.getPublicProfile(),
      chats: chats.map(chat => ({
        id: chat._id,
        title: chat.title,
        description: chat.description,
        messages: chat.messages,
        settings: chat.settings,
        stats: chat.stats,
        tags: chat.tags,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt
      })),
      exportedAt: new Date().toISOString(),
      totalChats: chats.length,
      totalMessages: chats.reduce((sum, chat) => sum + chat.messages.length, 0)
    };

    res.status(200).json({
      success: true,
      message: 'Data exported successfully',
      data: exportData
    });

  } catch (error) {
    console.error('Export data error:', error);
    next(error);
  }
};
