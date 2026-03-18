import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import ideaRoutes from './routes/idea';
import prdRoutes from './routes/prd';
import designRoutes from './routes/design';
import uiRoutes from './routes/ui';
import codeRoutes from './routes/code';
import deployRoutes from './routes/deploy';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(requestLogger);

// Routes
app.use('/api/idea',   ideaRoutes);
app.use('/api/prd',    prdRoutes);
app.use('/api/design', designRoutes);
app.use('/api/ui',     uiRoutes);
app.use('/api/code',   codeRoutes);
app.use('/api/deploy', deployRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404 + Error handlers (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 AI App Builder API running on http://localhost:${PORT}`);
});

export default app;
