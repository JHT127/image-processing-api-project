import express from 'express';
import routes from './routes/api';
import { Request, Response } from 'express';

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Basic route for testing
app.get('/', (req: Request, res: Response): void => {
  res.send('Image Processing API is working!');
});

// Start server
app.listen(port, (): void => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${port}`);
});

export default app;
