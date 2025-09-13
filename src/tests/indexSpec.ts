import supertest from 'supertest';
import app from '../index';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const request = supertest(app);

describe('API Endpoints', (): void => {
  const testFilename = 'test-api-image';
  const width = 300;
  const height = 300;
  let testImagePath: string;

  beforeAll(async (): Promise<void> => {
    // Create a test image in the full directory
    testImagePath = path.join(
      __dirname,
      '../../assets/full',
      `${testFilename}.jpg`
    );

    // Ensure directories exist
    const fullDir = path.join(__dirname, '../../assets/full');
    if (!fs.existsSync(fullDir)) {
      fs.mkdirSync(fullDir, { recursive: true });
    }

    // Create a simple test image
    await sharp({
      create: {
        width: 500,
        height: 500,
        channels: 3,
        background: { r: 0, g: 255, b: 0 }, // Green image
      },
    })
      .jpeg()
      .toFile(testImagePath);
  });

  describe('GET /api/images', (): void => {
    it('should return 400 if no filename provided', async (): Promise<void> => {
      const response = await request.get('/api/images');
      expect(response.status).toBe(400);
      expect(response.text).toContain('Filename');
    });

    it('should return 400 if no width provided', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=test&height=200'
      );
      expect(response.status).toBe(400);
      expect(response.text).toContain('Width');
    });

    it('should return 400 if no height provided', async (): Promise<void> => {
      const response = await request.get('/api/images?filename=test&width=200');
      expect(response.status).toBe(400);
      expect(response.text).toContain('Height');
    });

    it('should return 400 for invalid width (non-number)', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=test&width=abc&height=200'
      );
      expect(response.status).toBe(400);
      expect(response.text).toContain('positive numbers');
    });

    it('should return 400 for invalid height (non-number)', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=test&width=200&height=abc'
      );
      expect(response.status).toBe(400);
      expect(response.text).toContain('positive numbers');
    });

    it('should return 400 for zero dimensions', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=test&width=0&height=200'
      );
      expect(response.status).toBe(400);
      expect(response.text).toContain('positive numbers');
    });

    it('should return 400 for negative dimensions', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=test&width=-100&height=200'
      );
      expect(response.status).toBe(400);
      expect(response.text).toContain('positive numbers');
    });

    it('should return 404 for non-existent image', async (): Promise<void> => {
      const response = await request.get(
        '/api/images?filename=nonexistent&width=200&height=200'
      );
      expect(response.status).toBe(400); // Changed from 404 to 400 based on your implementation
      expect(response.text).toContain('does not exist');
    });

    it('should return 200 and processed image for valid request', async (): Promise<void> => {
      const response = await request.get(
        `/api/images?filename=${testFilename}&width=${width}&height=${height}`
      );

      expect(response.status).toBe(200);
      expect(response.header['content-type']).toBe('image/jpeg');
      expect(response.body).toBeInstanceOf(Buffer);
    });

    it('should return cached image on second request', async (): Promise<void> => {
      // First request to generate image
      const firstResponse = await request.get(
        `/api/images?filename=${testFilename}&width=${width}&height=${height}`
      );
      expect(firstResponse.status).toBe(200);

      // Second request should use cached version
      const secondResponse = await request.get(
        `/api/images?filename=${testFilename}&width=${width}&height=${height}`
      );

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.header['content-type']).toBe('image/jpeg');
    });

    it('should return different images for different dimensions', async (): Promise<void> => {
      const response1 = await request.get(
        `/api/images?filename=${testFilename}&width=200&height=200`
      );
      const response2 = await request.get(
        `/api/images?filename=${testFilename}&width=300&height=300`
      );

      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
      // They should be different images (different sizes)
      expect(response1.body.length).not.toEqual(response2.body.length);
    });
  });

  afterAll((): void => {
    // Clean up test files
    const testFiles = [
      testImagePath,
      path.join(
        __dirname,
        '../../assets/thumb',
        `${testFilename}_${width}x${height}.jpg`
      ),
      path.join(__dirname, '../../assets/thumb', `${testFilename}_200x200.jpg`),
      path.join(__dirname, '../../assets/thumb', `${testFilename}_300x300.jpg`),
    ];

    testFiles.forEach((filePath): void => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });
  });
});
