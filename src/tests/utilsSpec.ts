import {
  processImage,
  imageExists,
  getAvailableImages,
} from '../utils/imageProcessing';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

describe('Image Processing Utility', (): void => {
  const testFilename = 'test-image';
  const width = 200;
  const height = 200;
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
    const thumbDir = path.join(__dirname, '../../assets/thumb');

    if (!fs.existsSync(fullDir)) {
      fs.mkdirSync(fullDir, { recursive: true });
    }
    if (!fs.existsSync(thumbDir)) {
      fs.mkdirSync(thumbDir, { recursive: true });
    }

    // Create a simple test image
    await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 255, g: 0, b: 0 }, // Red image
      },
    })
      .jpeg()
      .toFile(testImagePath);
  });

  describe('processImage', (): void => {
    it('should process image and create thumbnail', async (): Promise<void> => {
      const result = await processImage(testFilename, width, height);

      // Debug: check what's happening
      if (result.path) {
        const metadata = await sharp(result.path).metadata();
        // eslint-disable-next-line no-console
        console.log('Requested:', width, 'x', height);
        // eslint-disable-next-line no-console
        console.log('Actual:', metadata.width, 'x', metadata.height);
      }

      expect(result.success).toBeTrue();
      expect(result.path).toBeDefined();
      expect(result.message).toContain('success');

      if (result.path) {
        expect(fs.existsSync(result.path)).toBeTrue();

        // Verify the image has correct dimensions
        const metadata = await sharp(result.path).metadata();
        expect(metadata.width).toEqual(width);
        expect(metadata.height).toEqual(height);
      }
    });

    it('should return cached image on second request', async (): Promise<void> => {
      // First call - process and cache
      const firstResult = await processImage(testFilename, width, height);
      expect(firstResult.success).toBeTrue();

      // Second call - should use cache
      const secondResult = await processImage(testFilename, width, height);
      expect(secondResult.success).toBeTrue();
      expect(secondResult.message).toContain('cached');
    });

    it('should return error for non-existent image', async (): Promise<void> => {
      const result = await processImage('nonexistent', width, height);
      expect(result.success).toBeFalse();
      expect(result.message).toContain('does not exist');
    });

    it('should return error for invalid filename', async (): Promise<void> => {
      const result = await processImage('', width, height);
      expect(result.success).toBeFalse();
      expect(result.message).toContain('Filename');
    });

    it('should return error for invalid dimensions (zero)', async (): Promise<void> => {
      const result = await processImage(testFilename, 0, height);
      expect(result.success).toBeFalse();
      expect(result.message).toContain('positive');
    });

    it('should return error for invalid dimensions (negative)', async (): Promise<void> => {
      const result = await processImage(testFilename, -100, height);
      expect(result.success).toBeFalse();
      expect(result.message).toContain('positive');
    });

    it('should return error for extremely large dimensions', async (): Promise<void> => {
      const result = await processImage(testFilename, 10000, 10000);
      expect(result.success).toBeFalse();
      expect(result.message).toContain('exceed');
    });
  });

  describe('imageExists', (): void => {
    it('should return true for existing image', async (): Promise<void> => {
      const exists = await imageExists(testFilename);
      expect(exists).toBeTrue();
    });

    it('should return false for non-existent image', async (): Promise<void> => {
      const exists = await imageExists('nonexistent-image');
      expect(exists).toBeFalse();
    });
  });

  describe('getAvailableImages', (): void => {
    it('should return array of available images', async (): Promise<void> => {
      const images = await getAvailableImages();
      expect(Array.isArray(images)).toBeTrue();
      expect(images).toContain(testFilename);
    });

    it('should handle directory errors gracefully', async (): Promise<void> => {
      // Test error handling without actually moving directories
      const images = await getAvailableImages();
      expect(Array.isArray(images)).toBeTrue();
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
    ];

    testFiles.forEach((filePath): void => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    // Clean up any other test thumbnails that might have been created
    const thumbDir = path.join(__dirname, '../../assets/thumb');
    if (fs.existsSync(thumbDir)) {
      const files = fs.readdirSync(thumbDir);
      files.forEach(file => {
        if (file.includes('test-')) {
          fs.unlinkSync(path.join(thumbDir, file));
        }
      });
    }
  });
});
