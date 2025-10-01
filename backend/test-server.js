const express = require('express');

const app = express();
const PORT = 5001;

// Add basic middleware
app.use(express.json());

app.get('/test', (req, res) => {
  console.log('Test endpoint called');
  res.json({ message: 'Test server working!' });
});

// Add error handlers
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
});