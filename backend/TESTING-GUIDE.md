# How to Check if Your Node.js Express Backend API is Working

## Step 1: Basic Server Check

### Start the Server
```powershell
# Navigate to backend directory
cd "C:\Users\sharv\Downloads\backend project\backend"

# Start the server
node server.js
```

**Expected Output:**
```
MongoDB connected
Server running on port 5000
```

If you see this output, your server is starting correctly.

## Step 2: Check Server Status

### Option A: Using PowerShell
```powershell
# Check if server is listening on port 5000
netstat -ano | findstr :5000
```

### Option B: Using Browser
Open your browser and go to: `http://localhost:5000/api/health`

**Expected Response:**
```json
{
  "success": true,
  "message": "API is healthy."
}
```

## Step 3: Test API Endpoints

### Test 1: Health Check
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
```

### Test 2: User Registration
```powershell
$body = @{
    name = "Test User"
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully."
}
```

### Test 3: User Login
```powershell
$loginBody = @{
    email = "test@example.com"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $response.data.token
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Test 4: Chat Message (requires token from login)
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

$chatBody = @{
    message = "Hello, how are you?"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/chat/send-message" -Method Post -Body $chatBody -ContentType "application/json" -Headers $headers
```

## Step 4: Test with Postman or Thunder Client

### Import these requests into Postman:

1. **Health Check**
   - GET: `http://localhost:5000/api/health`

2. **Register User**
   - POST: `http://localhost:5000/api/auth/register`
   - Body (JSON):
   ```json
   {
     "name": "Test User",
     "email": "test@example.com",
     "password": "password123"
   }
   ```

3. **Login User**
   - POST: `http://localhost:5000/api/auth/login`
   - Body (JSON):
   ```json
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```

4. **Send Chat Message**
   - POST: `http://localhost:5000/api/chat/send-message`
   - Headers: `Authorization: Bearer YOUR_JWT_TOKEN`
   - Body (JSON):
   ```json
   {
     "message": "Hello, how are you?"
   }
   ```

## Step 5: Check Logs

### Common Issues and Solutions:

1. **Server crashes on request:**
   - Check if MongoDB is running
   - Verify environment variables in .env file
   - Check for missing dependencies

2. **Connection refused:**
   - Make sure server is running
   - Check if port 5000 is available
   - Verify firewall settings

3. **OpenRouter API errors:**
   - Verify your OpenRouter API key in .env
   - Check internet connection
   - Ensure API key has proper permissions

## Step 6: MongoDB Check

### Verify MongoDB Connection:
```powershell
# Check if MongoDB is running (default port 27017)
netstat -ano | findstr :27017
```

### Connect to MongoDB (if you have MongoDB shell):
```bash
mongosh
use ai-chatbot
show collections
```

## Expected Project Structure:
```
backend/
├── server.js ✓
├── .env ✓
├── package.json ✓
├── config/
│   ├── database.js ✓
│   └── config.js ✓
├── models/
│   ├── User.js ✓
│   └── Chat.js ✓
├── routes/
│   ├── auth.js ✓
│   ├── chat.js ✓
│   └── user.js ✓
├── controllers/
│   ├── authController.js ✓
│   ├── chatController.js ✓
│   └── userController.js ✓
├── middleware/
│   ├── auth.js ✓
│   ├── validation.js ✓
│   └── errorHandler.js ✓
└── services/
    └── openRouterService.js ✓
```

## Troubleshooting:

1. **If server won't start:**
   ```powershell
   # Check for missing dependencies
   npm install
   
   # Check Node.js version
   node --version
   ```

2. **If MongoDB connection fails:**
   - Make sure MongoDB is installed and running
   - Check connection string in .env file
   - Verify MongoDB service is started

3. **If API calls fail:**
   - Check server logs for errors
   - Verify request format (JSON, headers)
   - Test with curl or Postman

Your Node.js Express backend API server should be fully functional with these tests!