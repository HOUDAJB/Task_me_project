require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
const auth = require('./middlewares/auth');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware pour attacher io
app.use((req, res, next) => {
  req.io = io;
  next();
});

const Task = require('./models/Task');
const History = require('./models/History');

const startCronJobs = require('./cronJobs');
startCronJobs();

const PORT = process.env.PORT || 5000;

// middlewares globaux
app.use(cors());
app.use(express.json());

// Socket.io Connection Logic
io.on('connection', (socket) => {
  console.log('User connected', socket.id);
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined room`);
  });
  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// routes publiques (register, login)
app.use('/api', authRoutes);

// routes protégées (tasks)
app.use('/api/tasks', auth, taskRoutes);
app.use('/api/assignments', auth, require('./routes/assignmentRoutes'));
app.use('/api/vehicles', auth, require('./routes/vehicleRoutes'));
app.use('/api/users', auth, require('./routes/userRoutes'));
app.use('/api/stats', auth, require('./routes/statsRoutes'));
app.use('/api/notifications', auth, require('./routes/notificationRoutes'));
app.use('/api/messages', auth, require('./routes/messageRoutes'));

// connexion MongoDB
mongoose
  .connect('mongodb://localhost:27017/taskme')
  .then(() => {
    console.log('Connexion à MongoDB établie');
    http.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch(err => console.error('Erreur MongoDB:', err));

// gestion des erreurs (TOUJOURS à la fin)
app.use(errorHandler);
