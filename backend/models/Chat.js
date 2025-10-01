const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: [true, 'Message role is required']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [10000, 'Message content cannot exceed 10,000 characters']
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  tokens: {
    input: { type: Number, default: 0 },
    output: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  model: {
    type: String,
    default: 'openai/gpt-3.5-turbo'
  },
  metadata: {
    processingTime: { type: Number, default: 0 }, // in milliseconds
    temperature: { type: Number, default: 0.7 },
    maxTokens: { type: Number, default: 1000 }
  }
}, {
  timestamps: true
});

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Chat title cannot exceed 100 characters'],
    default: 'New Chat'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Chat description cannot exceed 500 characters'],
    default: ''
  },
  messages: [messageSchema],
  settings: {
    model: {
      type: String,
      enum: ['openai/gpt-3.5-turbo', 'openai/gpt-4', 'anthropic/claude-3', 'meta-llama/llama-2-70b'],
      default: 'openai/gpt-3.5-turbo'
    },
    temperature: {
      type: Number,
      min: 0,
      max: 2,
      default: 0.7
    },
    maxTokens: {
      type: Number,
      min: 100,
      max: 4000,
      default: 1000
    },
    systemPrompt: {
      type: String,
      maxlength: [2000, 'System prompt cannot exceed 2,000 characters'],
      default: 'You are a helpful AI assistant.'
    }
  },
  stats: {
    messageCount: {
      type: Number,
      default: 0
    },
    totalTokens: {
      type: Number,
      default: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  isShared: {
    type: Boolean,
    default: false
  },
  shareUrl: {
    type: String,
    default: null
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 30
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ userId: 1, updatedAt: -1 });
chatSchema.index({ userId: 1, isArchived: 1 });
chatSchema.index({ 'messages.timestamp': -1 });
chatSchema.index({ tags: 1 });

// Virtual for message count
chatSchema.virtual('messageCount').get(function() {
  return this.messages.length;
});

// Virtual for last message
chatSchema.virtual('lastMessage').get(function() {
  return this.messages.length > 0 ? this.messages[this.messages.length - 1] : null;
});

// Pre-save middleware to update stats
chatSchema.pre('save', function(next) {
  if (this.isModified('messages')) {
    this.stats.messageCount = this.messages.length;
    this.stats.totalTokens = this.messages.reduce((total, msg) => total + (msg.tokens?.total || 0), 0);
    this.stats.lastActivity = new Date();
    
    // Auto-generate title from first user message if no title set
    if (!this.title || this.title === 'New Chat') {
      const firstUserMessage = this.messages.find(msg => msg.role === 'user');
      if (firstUserMessage) {
        this.title = firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '');
      }
    }
  }
  next();
});

// Instance methods
chatSchema.methods.addMessage = function(role, content, metadata = {}) {
  const message = {
    role,
    content,
    timestamp: new Date(),
    model: metadata.model || this.settings.model,
    tokens: metadata.tokens || { input: 0, output: 0, total: 0 },
    metadata: {
      processingTime: metadata.processingTime || 0,
      temperature: metadata.temperature || this.settings.temperature,
      maxTokens: metadata.maxTokens || this.settings.maxTokens
    }
  };
  
  this.messages.push(message);
  this.stats.lastActivity = new Date();
  
  return message;
};

chatSchema.methods.removeMessage = function(messageId) {
  this.messages = this.messages.filter(msg => msg._id.toString() !== messageId);
  this.stats.lastActivity = new Date();
  return this.save();
};

chatSchema.methods.updateMessage = function(messageId, content) {
  const message = this.messages.id(messageId);
  if (message) {
    message.content = content;
    message.timestamp = new Date();
    this.stats.lastActivity = new Date();
  }
  return message;
};

chatSchema.methods.clearMessages = function() {
  this.messages = [];
  this.stats.messageCount = 0;
  this.stats.totalTokens = 0;
  this.stats.lastActivity = new Date();
  return this.save();
};

chatSchema.methods.archive = function() {
  this.isArchived = true;
  return this.save();
};

chatSchema.methods.unarchive = function() {
  this.isArchived = false;
  return this.save();
};

chatSchema.methods.generateShareUrl = function() {
  if (!this.shareUrl) {
    this.shareUrl = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.isShared = true;
  }
  return this.shareUrl;
};

// Static methods
chatSchema.statics.findByUser = function(userId, options = {}) {
  const query = { userId };
  
  if (options.archived !== undefined) {
    query.isArchived = options.archived;
  }
  
  if (options.tags && options.tags.length > 0) {
    query.tags = { $in: options.tags };
  }
  
  return this.find(query)
    .sort({ updatedAt: -1 })
    .limit(options.limit || 50)
    .skip(options.skip || 0);
};

chatSchema.statics.findRecentByUser = function(userId, limit = 10) {
  return this.find({ userId, isArchived: false })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .select('title description stats createdAt updatedAt');
};

chatSchema.statics.searchByUser = function(userId, searchTerm) {
  return this.find({
    userId,
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { 'messages.content': { $regex: searchTerm, $options: 'i' } }
    ]
  }).sort({ updatedAt: -1 });
};

module.exports = mongoose.model('Chat', chatSchema);
