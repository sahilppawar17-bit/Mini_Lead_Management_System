const app = require('./app');
const { initializeDatabase } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Initialize and/or seed database tables
    await initializeDatabase();

    // 2. Start Express Server
    app.listen(PORT, () => {
      console.log(`Backend server is running on port ${PORT}`);
      console.log(`API endpoints accessible at http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error('Failed to start server due to database error:', err);
    process.exit(1);
  }
};

startServer();
