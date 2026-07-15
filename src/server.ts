import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app';
import { initializeCoreSystems, config } from './config/app.config';

const PORT = config.env.PORT || 5000;

// Handle Uncaught Exceptions globally
process.on('uncaughtException', (err: Error) => {
  config.logger.error({ err }, 'UNCAUGHT EXCEPTION! Shutting down...');
  process.exit(1);
});

import { Server } from 'http';

let server: Server;

const startServer = async () => {
  try {
    await initializeCoreSystems();
    
    server = app.listen(PORT, () => {
      config.logger.info(`Server is running on port ${PORT} in ${config.env.NODE_ENV} mode.`);
    });
  } catch (error) {
    config.logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
};

startServer();

// Handle Unhandled Promise Rejections globally
process.on('unhandledRejection', (err: Error) => {
  config.logger.error({ err }, 'UNHANDLED REJECTION! Shutting down...');
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

// Graceful Shutdown
const gracefulShutdown = () => {
  config.logger.info('Received termination signal. Gracefully shutting down...');
  if (server) {
    server.close(async () => {
      config.logger.info('HTTP server closed.');
      await mongoose.connection.close();
      config.logger.info('MongoDB connection closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
