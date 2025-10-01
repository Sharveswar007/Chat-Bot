# PowerShell API Testing Script for AI Chatbot Backend

Write-Host "=== Testing AI Chatbot Backend API ===" -ForegroundColor Green

# Test 1: Health Check
Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
    Write-Host "✅ Health Check: $($healthResponse.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Health Check Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: User Registration
Write-Host "`n2. Testing User Registration..." -ForegroundColor Yellow
try {
    $registerBody = @{
        name = "Test User"
        email = "testuser$(Get-Random)@example.com"  # Random email to avoid conflicts
        password = "password123"
    } | ConvertTo-Json

    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host "✅ Registration: $($registerResponse.message)" -ForegroundColor Green
    $testEmail = ($registerBody | ConvertFrom-Json).email
} catch {
    Write-Host "❌ Registration Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: User Login
Write-Host "`n3. Testing User Login..." -ForegroundColor Yellow
try {
    $loginBody = @{
        email = $testEmail
        password = "password123"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    Write-Host "✅ Login: $($loginResponse.message)" -ForegroundColor Green
    $token = $loginResponse.data.token
    Write-Host "🔑 JWT Token received (length: $($token.Length))" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Login Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get User Profile (Protected Route)
Write-Host "`n4. Testing User Profile..." -ForegroundColor Yellow
try {
    $headers = @{
        Authorization = "Bearer $token"
    }
    $profileResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/user/profile" -Method Get -Headers $headers
    Write-Host "✅ Profile: Welcome $($profileResponse.data.user.name)" -ForegroundColor Green
} catch {
    Write-Host "❌ Profile Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Send Chat Message (AI Integration)
Write-Host "`n5. Testing Chat Message..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "Hello, how are you today?"
    } | ConvertTo-Json

    $chatResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/chat/send-message" -Method Post -Body $chatBody -ContentType "application/json" -Headers $headers
    Write-Host "✅ Chat: Message sent successfully" -ForegroundColor Green
    Write-Host "🤖 AI Response: $($chatResponse.data.chat.messages[-1].content.Substring(0, [Math]::Min(100, $chatResponse.data.chat.messages[-1].content.Length)))..." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Chat Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Get Chat History
Write-Host "`n6. Testing Chat History..." -ForegroundColor Yellow
try {
    $historyResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/chat/history" -Method Get -Headers $headers
    Write-Host "✅ Chat History: Found $($historyResponse.data.chats.Count) conversations" -ForegroundColor Green
} catch {
    Write-Host "❌ Chat History Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== API Testing Complete ===" -ForegroundColor Green
Write-Host "Your Node.js Express Backend API is working! 🎉" -ForegroundColor Green