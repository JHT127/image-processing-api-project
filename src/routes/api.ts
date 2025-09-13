import express, { Request, Response } from 'express';
import { processImage, ImageProcessingResult } from '../utils/imageProcessing';
import path from 'path';

const router = express.Router();

router.get('/images', async (req: Request, res: Response): Promise<void> => {
  try {
    const { filename, width, height } = req.query;

    // Validate parameters
    if (!filename) {
      res.status(400).send('Filename parameter is required');
      return;
    }

    if (!width || !height) {
      if (!width && !height) {
        res.status(400).send('Width and height parameters are required');
      } else if (!width) {
        res.status(400).send('Width parameter is required');
      } else {
        res.status(400).send('Height parameter is required');
      }
      return;
    }

    const widthNum = parseInt(width as string, 10);
    const heightNum = parseInt(height as string, 10);

    if (
      isNaN(widthNum) ||
      isNaN(heightNum) ||
      widthNum <= 0 ||
      heightNum <= 0
    ) {
      res.status(400).send('Width and height must be positive numbers');
      return;
    }

    // Process image
    const result: ImageProcessingResult = await processImage(
      filename as string,
      widthNum,
      heightNum
    );

    // Check if processing was successful
    if (!result.success) {
      res.status(400).send(result.message);
      return;
    }

    // Send processed image - use absolute path for sendFile
    res.sendFile(path.resolve(result.path!));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
    res.status(500).send('Error processing image');
  }
});

export default router;
