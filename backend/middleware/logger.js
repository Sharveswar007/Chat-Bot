const morgan = require('morgan');

// Request/response logging middleware
const logger = morgan('combined');

module.exports = logger;
