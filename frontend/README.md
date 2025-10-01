# AI Chatbot Frontend

A modern React frontend for the AI Chatbot application with user authentication, real-time chat interface, and profile management.

## Features

- ✅ **User Authentication** - Login/Register with JWT token management
- ✅ **Real-time Chat Interface** - Clean, responsive chat UI
- ✅ **Chat History** - View and manage conversation history
- ✅ **Profile Management** - Update user profile and account settings
- ✅ **Responsive Design** - Works on desktop and mobile devices
- ✅ **Error Handling** - Comprehensive error handling and user feedback
- ✅ **Loading States** - Loading indicators for better UX
- ✅ **Auto-scrolling** - Messages automatically scroll to bottom

## Tech Stack

- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Context API** - State management for authentication
- **CSS3** - Modern styling with flexbox/grid
- **Local Storage** - JWT token persistence

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   └── LoadingSpinner.js
│   ├── pages/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Chat.js
│   │   └── Profile.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── global.css
│   ├── App.js
│   └── index.js
├── package.json
└── README.md
```

## Installation & Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## Environment Variables

Create a `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000
```

## API Integration

The frontend integrates with the backend API through:

- **Authentication endpoints** - Login, Register, Logout
- **Chat endpoints** - Send messages, Get history, Clear history
- **User endpoints** - Get profile, Update profile, Delete account

## Features Overview

### Authentication
- JWT token-based authentication
- Automatic token refresh handling
- Protected routes with redirect
- Persistent login sessions

### Chat Interface
- Real-time message display
- Message history sidebar
- Auto-scrolling to new messages
- Loading indicators during API calls
- Error handling for failed messages

### Profile Management
- Update name, email, password
- Account deletion with confirmation
- Form validation and error handling

### Responsive Design
- Mobile-first approach
- Flexible chat layout
- Touch-friendly interface
- Optimized for all screen sizes

## Usage

1. **Register/Login** - Create account or sign in
2. **Start Chatting** - Type messages and get AI responses
3. **View History** - Browse previous conversations
4. **Manage Profile** - Update account settings

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run test suite
- `npm run eject` - Eject from Create React App

### Code Structure

- **Components** - Reusable UI components
- **Pages** - Route-level components
- **Context** - Global state management
- **Services** - API integration layer
- **Styles** - Global CSS styling

## Deployment

1. Build the production version:
   ```bash
   npm run build
   ```

2. Deploy the `build` folder to your hosting service

3. Configure environment variables for production

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details