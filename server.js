import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js'; 
import documentRoutes from './routes/document.routes.js'
import approvalRoutes from './routes/approval.routes.js';
import userRoutes from './routes/user.routes.js';
import alertRoutes from "./routes/alert.routes.js";

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());


app.get('/', (req, res) => {
  res.status(200).json({ message: 'Hello from KMRL Backend API!' });
});


app.use('/api/auth', authRoutes); 
app.use('/api/documents', documentRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/users', userRoutes);
app.use('/api/alerts', alertRoutes)

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
