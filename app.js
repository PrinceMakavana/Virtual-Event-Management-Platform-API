require('dotenv').config();
const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

const sequelize = require('./config/database');
const usersRoute = require("./routes/usersRoute.js");
const healthRoute = require("./routes/healthRoute.js");
const eventsRoute = require("./routes/eventsRoute.js");
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');
const AppError = require('./utils/AppError');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom Middleware
app.use(logger);

// Routes
app.use("/health", healthRoute);
app.use("/users", usersRoute);
app.use("/events", eventsRoute);

// 404 Handler - must be after all other routes
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(errorHandler);

const requiredEnvVars = ['JWT_SECRET']; 
const missingEnvVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error(`Error: Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

// Connect to PostgreSQL and start server
sequelize.sync() // Sync models with DB
  .then(() => {
    console.log("Connected to PostgreSQL");
    app.listen(port, () => {
      console.log("Server is running on Port " + port);
    });
  })
  .catch((err) => {
    console.log("Database Connection Error:", err);
    // process.exit(1); // Optional: keep running or exit
  });

module.exports = app;
