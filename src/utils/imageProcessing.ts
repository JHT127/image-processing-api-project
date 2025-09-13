import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { promisify } from 'util';

// Promisify fs functions for better async handling
const accessAsync = promisify(fs.access);
const mkdirAsync = promisify(fs.mkdir);
const statAsync = promisify(fs.stat);

// Interface for processing results
export interface ImageProcessingResult {
  success: boolean;
  message?: string;
  path?: string;
  width?: number;
  height?: number;
}

// Interface for validation results
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  width?: number;
  height?: number;
}

// Directory paths
const fullDir = path.join(__dirname, '../../assets/full');
const thumbDir = path.join(__dirname, '../../assets/thumb');

/**
 * Ensures a directory exists, creates it if it doesn't
 */
const ensureDirectoryExists = async (directoryPath: string): Promise<void> => {
  try {
    await accessAsync(directoryPath);
  } catch (error) {
    // Directory doesn't exist, create it
    try {
      await mkdirAsync(directoryPath, { recursive: true });
      // eslint-disable-next-line no-console
      console.log(`Created directory: ${directoryPath}`);
    } catch (mkdirError) {
      throw new Error(
        `Failed to create directory ${directoryPath}: ${mkdirError instanceof Error ? mkdirError.message : 'Unknown error'}`
      );
    }
  }
};

/**
 * Validates input parameters for image processing
 */
const validateInput = async (
  filename: string,
  width: number,
  height: number
): Promise<ValidationResult> => {
  const errors: string[] = [];

  // Validate filename
  if (
    !filename ||
    typeof filename !== 'string' ||
    filename.trim().length === 0
  ) {
    errors.push('Filename is required and must be a non-empty string');
  } else if (!/^[a-zA-Z0-9_-]+$/.test(filename)) {
    errors.push(
      'Filename can only contain letters, numbers, underscores, and hyphens'
    );
  }

  // Validate dimensions
  if (isNaN(width) || isNaN(height)) {
    errors.push('Width and height must be numbers');
  } else {
    if (width <= 0) errors.push('Width must be a positive number');
    if (height <= 0) errors.push('Height must be a positive number');
    if (width > 5000) errors.push('Width cannot exceed 5000 pixels');
    if (height > 5000) errors.push('Height cannot exceed 5000 pixels');
  }

  // Check if input file exists (only if other validations pass)
  if (errors.length === 0) {
    const inputPath = path.join(fullDir, `${filename}.jpg`);
    try {
      await accessAsync(inputPath);
    } catch (error) {
      errors.push(
        `Input file "${filename}.jpg" does not exist in assets/full/`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    width: Math.round(width),
    height: Math.round(height),
  };
};

/**
 * Processes an image with the given parameters
 */
export const processImage = async (
  filename: string,
  width: number,
  height: number
): Promise<ImageProcessingResult> => {
  try {
    // Ensure directories exist
    await ensureDirectoryExists(fullDir);
    await ensureDirectoryExists(thumbDir);

    // Validate input parameters
    const validation = await validateInput(filename, width, height);

    if (!validation.isValid) {
      return {
        success: false,
        message: `Validation failed: ${validation.errors.join(', ')}`,
      };
    }

    // Use validated dimensions (rounded)
    const validatedWidth = validation.width!;
    const validatedHeight = validation.height!;

    // Input and output paths
    const inputPath = path.join(fullDir, `${filename}.jpg`);
    const outputFilename = `${filename}_${validatedWidth}x${validatedHeight}.jpg`;
    const outputPath = path.join(thumbDir, outputFilename);

    // Check if processed image already exists (caching)
    try {
      await accessAsync(outputPath);
      const stats = await statAsync(outputPath);

      if (stats.size > 0) {
        return {
          success: true,
          message: 'Served cached image',
          path: outputPath,
          width: validatedWidth,
          height: validatedHeight,
        };
      }
    } catch (error) {
      // File doesn't exist or is empty, proceed with processing
    }

    // Process image with Sharp
    try {
      await sharp(inputPath)
        .resize(validatedWidth, validatedHeight, {
          fit: 'cover',
          position: 'center',
          withoutEnlargement: false, // Allow enlarging small images
        })
        .jpeg({
          quality: 90,
          mozjpeg: true,
          force: false,
        })
        .toFile(outputPath);

      // Verify the output file was created successfully
      try {
        const outputStats = await statAsync(outputPath);
        if (outputStats.size === 0) {
          throw new Error('Output file was created but is empty');
        }
      } catch (verifyError) {
        throw new Error(
          `Failed to verify output file: ${verifyError instanceof Error ? verifyError.message : 'Unknown error'}`
        );
      }

      return {
        success: true,
        message: 'Image processed successfully',
        path: outputPath,
        width: validatedWidth,
        height: validatedHeight,
      };
    } catch (sharpError) {
      // Clean up if processing failed
      try {
        if (fs.existsSync(outputPath)) {
          fs.unlinkSync(outputPath);
        }
      } catch (cleanupError) {
        // eslint-disable-next-line no-console
        console.error('Failed to clean up partial output file:', cleanupError);
      }

      throw new Error(
        `Image processing failed: ${sharpError instanceof Error ? sharpError.message : 'Unknown error'}`
      );
    }
  } catch (error) {
    // Handle unexpected errors
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';

    return {
      success: false,
      message: `Unexpected error: ${errorMessage}`,
    };
  }
};

/**
 * Checks if an image exists in the full directory
 */
export const imageExists = async (filename: string): Promise<boolean> => {
  try {
    const inputPath = path.join(fullDir, `${filename}.jpg`);
    await accessAsync(inputPath);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Gets available image names from the full directory
 */
export const getAvailableImages = async (): Promise<string[]> => {
  try {
    await ensureDirectoryExists(fullDir);
    const files = fs.readdirSync(fullDir);

    return files
      .filter(file => file.toLowerCase().endsWith('.jpg'))
      .map(file => path.parse(file).name);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error reading available images:', error);
    return [];
  }
};
