# AI Chatbot Backend

A production-ready Node.js Express backend for an AI Chatbot application with user authentication, chat history management, and OpenRouter API integration.

## Features
- [x] User registration & login (JWT)
- [x] Secure password hashing (bcryptjs)
- [x] Chat with AI (OpenRouter API)
- [x] Save/view/delete chat history
- [x] User profile management & account deletion
- [x] Pagination for chat history
- [x] Rate limiting & security middleware
- [x] Comprehensive error handling
- [x] Health check endpoint
- [x] Logging & request/response logging
- [x] Graceful server shutdown

## Prerequisites
- Node.js >= 18.x
- MongoDB >= 5.x

## Installation
```sh
npm install
```

## Environment Variables
See `.env` for required variables.

## API Endpoints
See below for endpoint documentation and usage examples.

## Authentication Flow
- Register → Login → Use JWT for protected routes

## Database Schemas
- User: email, password, name, timestamps
- Chat: userId, messages[], title, timestamps

## Usage Examples
See endpoint curl examples below.

## Deployment
- Set environment variables
- Use process manager (PM2, Docker, etc.)

## Troubleshooting
- Check MongoDB connection
- Ensure .env is configured

## Contributing
PRs welcome!

## License
MIT
