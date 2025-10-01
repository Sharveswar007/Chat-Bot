const express = require('express');
const app = express();

// Simple health endpoint
app.get('/health', (req, res) => {
    console.log('Health endpoint called');
    res.json({ status: 'OK', message: 'Server is running' });
});

const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Simple test server running on port ${PORT}`);
});

// Keep server alive
process.on('SIGINT', () => {
    console.log('Received SIGINT, but staying alive for testing');
});