'use strict';

// BEFORE keyden: env vars loaded from .env file on disk
require('dotenv').config();

const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    model: process.env.OPENAI_MODEL || '(not set)',
    openaiConfigured: !!process.env.OPENAI_API_KEY,
    dbConfigured: !!process.env.DATABASE_URL,
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
