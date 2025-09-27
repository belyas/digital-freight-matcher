import express from 'express';
import bodyParser from 'body-parser';
import routes from './routes';
import cors from 'cors';

const app = express();

app.use(bodyParser.json({ limit: '5mb' }));
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST'],
}));

app.use('/api/v1', routes);
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

export default app;
