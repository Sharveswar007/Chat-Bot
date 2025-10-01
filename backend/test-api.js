const axios = require('axios');

const testEndpoints = async () => {
  try {
    // Test health endpoint
    console.log('Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:5000/api/health');
    console.log('Health check:', healthResponse.data);

    // Test user registration
    console.log('\nTesting user registration...');
    const registerResponse = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Registration:', registerResponse.data);

    // Test user login
    console.log('\nTesting user login...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login:', loginResponse.data);
    
    const token = loginResponse.data.data.token;

    // Test chat message
    console.log('\nTesting chat message...');
    const chatResponse = await axios.post('http://localhost:5000/api/chat/send-message', {
      message: 'Hello, how are you?'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('Chat response:', chatResponse.data);

  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
};

testEndpoints();