require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'default_secret_key',
  API_KEY: process.env.API_KEY,

  // Gemini
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',

  // Stable Diffusion WebUI Forge
  SD_WEBUI_URL: process.env.SD_WEBUI_URL || 'http://127.0.0.1:7860',

  // Tavily
  TAVILY_API_KEY: process.env.TAVILY_API_KEY,

  // Vector Database Configuration
  VECTOR_DB_URL: process.env.VECTOR_DB_URL || 'http://localhost:8081',
  VECTOR_DB_COLLECTION: process.env.VECTOR_DB_COLLECTION || 'productsdetails',
  VECTOR_CONTEXT_LIMIT: parseInt(process.env.VECTOR_CONTEXT_LIMIT || '8', 10),

  // AstraDB Configuration
  ASTRA_DB_TOKEN: process.env.ASTRA_DB_TOKEN,
  ASTRA_DB_ENDPOINT: process.env.ASTRA_DB_ENDPOINT,
  ASTRA_DB_KEYSPACE: process.env.ASTRA_DB_KEYSPACE,
  EMBEDDING_MODEL: process.env.EMBEDDING_MODEL,
};
