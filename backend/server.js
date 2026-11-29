const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const quizRoutes = require('./routes/quizRoutes');
const examRoutes = require('./routes/examRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const studentRoutes = require('./routes/studentRoutes');
const pdfRoutes = require('./routes/pdfRoutes');
const { ensureDefaultInstitution } = require('./utils/initInstitution');
const cors = require('cors');

dotenv.config();

// Connect to MongoDB and initialize default institution
connectDB().then(async () => {
  await ensureDefaultInstitution();
}).catch((err) => {
  console.error("Database connection initialization error:", err);
});

const app = express();
app.use(cors());

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Primary API Routes
app.use('/api/v1/user', authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/quiz', quizRoutes);
app.use('/api/v1/exam', examRoutes);
app.use('/api/v1/teacher', teacherRoutes);
app.use('/api/v1/student', studentRoutes);
app.use('/api/v1/pdf', pdfRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    platform: 'Quizze Educational Management & Learning Platform',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
