// server.js

import dotenv from 'dotenv';
dotenv.config(); // 1) Load .env first

console.log('🔍 Environment Check:');
console.log('- GitHub Token:', process.env.GITHUB_TOKEN ? '✅ Loaded' : '❌ Missing');
console.log('- MongoDB URI:', process.env.MONGODB_URI ? '✅ Loaded' : '❌ Missing');
console.log('- Port:', process.env.PORT || '4000');

import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';           // ✅ For JWT auth

import { typeDefs } from './graphql/schema.js';
import { resolvers } from './graphql/resolvers.js';
import { startSnapshotWorker } from './workers/snapshotWorker.js';

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret'; // ✅ Secret for tokens

// 2) Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// 3) Create Apollo Server with auth context
const server = new ApolloServer({
  typeDefs,
  resolvers,
  // ✅ This runs for every GraphQL request
  context: async ({ req }) => {
    const auth = req.headers.authorization || '';  // e.g. "Bearer token"

    // If no token, user is null
    if (!auth.startsWith('Bearer ')) {
      return { userId: null };
    }

    const token = auth.replace('Bearer ', '');

    try {
      // Decode token (must match how you signed it in signup/login)
      const decoded = jwt.verify(token, JWT_SECRET); // common JWT verify usage [web:174]
      // decoded = { userId: "...", iat: ..., exp: ... }
      return { userId: decoded.userId };
    } catch (err) {
      console.error('❌ JWT verify error:', err.message);
      return { userId: null };
    }
  }
});

await server.start();

// 4) CORS - allow frontend
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true
  })
);

app.use(express.json());

// 5) GraphQL endpoint
app.use('/graphql', expressMiddleware(server));

// 6) Health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    githubToken: process.env.GITHUB_TOKEN ? 'Set ✅' : 'Missing ❌',
    mongoConnection:
      mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌'
  });
});

// 7) Snapshot worker
startSnapshotWorker();

// 8) Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}/graphql`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
});
