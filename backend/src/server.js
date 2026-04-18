import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import gemstoneRoutes from './routes/gemstones.js';
import adminRoutes from './routes/admin.js';

const app = express();

app.use(cors());
app.use(express.json());

// ✅ IMPORTANT: all routes must start with /api
app.use('/api/auth', authRoutes);
app.use('/api/gemstones', gemstoneRoutes);
app.use('/api/admin', adminRoutes);

app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => {
  res.send('API Running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});