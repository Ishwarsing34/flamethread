import './config.js';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import mongoose from 'mongoose';

import responseRouter from './routes/response.js';
import roastRouter from './routes/roast.js';

const app = new Hono();

// Extra allowed origins (your deployed frontend) come from CORS_ORIGINS,
// comma-separated, e.g. CORS_ORIGINS=https://flamethread.vercel.app
const allowedOrigins = [
  'http://localhost:3000',
  ...(process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
];

app.use('*', cors({
  origin: allowedOrigins,
  credentials: true,
}));

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("Error: DATABASE_URL is not defined in .env file");
  process.exit(1);
}

mongoose.connect(dbUrl)
  .then(() => {
    console.log("Database connected successfully!");
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });

const port = process.env.PORT || 3003;

app.get('/', (c) => c.text('Hello World!'));

app.route('/api/responses', responseRouter);
app.route('/api/roast', roastRouter);

serve({
  fetch: app.fetch,
  // Bind to loopback locally; hosts like Render set HOST=0.0.0.0.
  hostname: process.env.HOST || '127.0.0.1',
  port,
});

console.log(`Server running on ${process.env.HOST || '127.0.0.1'}:${port}`);
