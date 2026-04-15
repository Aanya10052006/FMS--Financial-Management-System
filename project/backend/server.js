const express = require('express');
const cors = require('cors');
const { modelVersion } = require('./services/aiModelService');

const userRoutes = require('./routes/userRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'fms-backend', port: PORT, modelVersion });
});

app.use('/api/user', userRoutes);
app.use('/api/analyze', analysisRoutes);
app.use('/api/recommend', recommendationRoutes);
app.use('/api/chat', chatRoutes);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
