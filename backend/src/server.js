const app = require('./app');
const { ensureDatabaseExists, sequelize } = require('./config/database');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // 1. Ensure database exists
    await ensureDatabaseExists();

    // 2. Connect to Database
    await sequelize.authenticate();
    console.log('Connection to PostgreSQL has been established successfully.');

    // 3. Synchronize models
    await sequelize.sync({ alter: true });
    console.log('Database tables synced successfully.');

    // 4. Start listening
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start the server:', error);
    process.exit(1);
  }
}

startServer();
