'use strict';

function getConfig() {
  return {
    openaiApiKey: process.env.OPENAI_API_KEY,
    databaseUrl: process.env.DATABASE_URL,
  };
}

module.exports = { getConfig };
