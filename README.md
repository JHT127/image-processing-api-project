# Image Processing API

A high-performance Node.js API for resizing and serving images on-demand with built-in caching capabilities. Built with TypeScript, Express, and Sharp for the Udacity Full Stack JavaScript Nanodegree First Project.

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Technology Stack](#️-technology-stack)
- [Installation & Setup](#-installation--setup)
  - [Prerequisites](#prerequisites)
  - [1. Clone and Install](#1-clone-and-install)
  - [2. Add Source Images](#2-add-source-images)
  - [3. Build and Test](#3-build-and-test)
- [API Usage](#-api-usage)
  - [Base URL](#base-url)
  - [Endpoint](#endpoint)
  - [Parameters](#parameters)
  - [Examples](#examples)
  - [Response Types](#response-types)
- [Project Structure](#-project-structure)
- [Testing](#-testing)
  - [Test Suite Overview](#test-suite-overview)
  - [Running Tests](#running-tests)
  - [Test Categories](#test-categories)
- [Available Scripts](#-available-scripts)
- [Configuration Files](#-configuration-files)
- [Error Handling](#-error-handling)
- [Caching Mechanism](#-caching-mechanism)
- [Review Guide](#-review-guide)
- [License](#-license)
- [Support](#-support)

## 📋 Project Overview

This API serves two primary purposes:

1. **Rapid Prototyping**: Place images into frontend with size set via URL parameters
2. **Production Service**: Serve properly scaled versions of images to reduce page load size

Instead of manually resizing and uploading multiple copies of images, this API handles resizing and serving stored images dynamically.

## 🚀 Features

- **Dynamic Image Resizing**: Resize JPEG images to any dimensions via URL parameters
- **Smart Caching**: Automatic storage of processed images for faster subsequent requests
- **Comprehensive Error Handling**: Clear error messages for all common scenarios
- **Type Safety**: Full TypeScript implementation with proper typing
- **Testing Suite**: Complete unit and integration testing with Jasmine (22 specs)
- **Code Quality**: ESLint and Prettier for consistent code style
- **Scalable Architecture**: Enterprise-ready structure for future expansion

## 🛠️ Technology Stack

- **Runtime**: Node.js + Express.js
- **Language**: TypeScript
- **Image Processing**: Sharp
- **Testing**: Jasmine + SuperTest
- **Code Quality**: ESLint + Prettier
- **Build Tool**: TypeScript Compiler

## 📦 Installation & Setup

### Prerequisites

- Node.js 16+
- npm or yarn

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd image-processing-api

# Install dependencies
npm install
```

### 2. Add Source Images

Download images from [Udacity's repository](https://github.com/udacity/cd0292-building-a-server-project-starter/tree/main/images) and place them in `assets/full/`:

**Required files in `assets/full/`:**
- `encenadaport.jpg`
- `fjord.jpg`
- `icelandwaterfall.jpg`
- `palmtunnel.jpg`
- `santamonica.jpg`

### 3. Build and Test

```bash
# Compile TypeScript to JavaScript
npm run build

# Run test suite (22 specs)
npm test

# Start development server
npm run dev
```

## 🎯 API Usage

### Base URL

```
http://localhost:3000/
```

### Endpoint

```
GET /images?filename=<name>&width=<number>&height=<number>
```

### Parameters

| Parameter  | Required | Type    | Description                                    |
|------------|----------|---------|------------------------------------------------|
| `filename` | Yes      | String  | Image name without extension (e.g., "fjord")  |
| `width`    | Yes      | Integer | Positive integer for desired width            |
| `height`   | Yes      | Integer | Positive integer for desired height           |

### Examples

**Successful Request:**

```
http://localhost:3000/api/images?filename=fjord&width=300&height=200
```

✅ **Returns**: Resized JPEG image (300×200 pixels)

**Error Examples:**

```bash
# Missing parameters
http://localhost:3000/api/images?width=300&height=200
http://localhost:3000/api/images?filename=fjord&height=200
http://localhost:3000/api/images?filename=fjord&width=300

# Invalid parameters
http://localhost:3000/api/images?filename=fjord&width=abc&height=200
http://localhost:3000/api/images?filename=fjord&width=0&height=200
http://localhost:3000/api/images?filename=fjord&width=-100&height=200

# Non-existent image
http://localhost:3000/api/images?filename=nonexistent&width=300&height=200
```

### Response Types

- **Success**: 200 OK with JPEG image
- **Client Errors**: 400 Bad Request with descriptive error message
- **Server Errors**: 500 Internal Server Error with generic error message

## 📁 Project Structure

```
image-processing-api/
├── src/                        # TypeScript source code
│   ├── index.ts               # Main server entry point
│   ├── routes/
│   │   └── api.ts             # API route handlers
│   ├── utils/
│   │   └── imageProcessing.ts # Image processing logic
│   └── tests/                 # Test files (22 specs)
│       ├── indexSpec.ts       # API endpoint tests
│       └── utilsSpec.ts       # Utility function tests
│  
├── assets/
│   ├── full/                  # Original source images
│   └── thumb/                 # Processed images (auto-generated)
├── dist/                      # Compiled JavaScript
├── spec/                      # Jasmine configuration
└── [configuration files]      # TypeScript, ESLint, Prettier configs
```

## 🧪 Testing

### Test Suite Overview

- **Total Specs**: 22 tests
- **Coverage**: API endpoints, image processing, error handling, utility functions
- **Framework**: Jasmine + SuperTest

### Running Tests

```bash
# Run complete test suite (22 specs)
npm test

# Output should show:
# Started
# .... (progress dots)
# Executed 22 of 22 specs SUCCESS in X.XXX secs

# Run with verbose output
npx jasmine --verbose

# Run specific test file
npx jasmine dist/tests/indexSpec.js
npx jasmine dist/tests/utilsSpec.js
```

### Test Categories

1. **API Endpoints** (9 specs): Request validation, error handling, success cases
2. **Image Processing** (7 specs): Resizing, caching, error scenarios
3. **Utility Functions** (4 specs): Image existence checking, directory handling
4. **Edge Cases** (2 specs): Extreme values, error conditions

## 📜 Available Scripts

```bash
# Format code with Prettier
npm run format

# Run ESLint code analysis
npm run lint

# Start production server
npm start

# Start development server (auto-reload)
npm run dev

# Compile TypeScript to JavaScript
npm run build

# Run test suite
npm test
```

## 🔧 Configuration Files

- **`tsconfig.json`**: TypeScript compilation settings
- **`.eslintrc.json`**: ESLint rules and code quality standards
- **`.prettierrc`**: Code formatting rules
- **`spec/support/jasmine.json`**: Jasmine test configuration

## 🚦 Error Handling

The API provides specific error messages for:

| Error Scenario        | HTTP Status             | Error Message                                        |
|-----------------------|-------------------------|------------------------------------------------------|
| Missing filename      | 400 Bad Request         | Filename parameter is required                       |
| Missing width         | 400 Bad Request         | Width parameter is required                          |
| Missing height        | 400 Bad Request         | Height parameter is required                         |
| Invalid dimensions    | 400 Bad Request         | Width and height must be positive numbers           |
| Non-existent image    | 400 Bad Request         | Input file "filename.jpg" does not exist in assets/full/ |
| Processing errors     | 500 Internal Server Error| Error processing image                              |

## 💾 Caching Mechanism

- **First Request**: Image is processed and saved to `assets/thumb/`
- **Subsequent Requests**: Served from cached version in `assets/thumb/`
- **Cache Naming**: `filename_widthxheight.jpg` (e.g., `fjord_300x200.jpg`)
- **Performance**: Second request is significantly faster

## 👨‍💻 Review Guide

### For Udacity Reviewers:

1. **Setup and Test:**
   ```bash
   npm install
   npm run build
   npm test # Should pass 22/22 specs
   ```

2. **Run Development Server:**
   ```bash
   npm run dev
   
   # Test URLs in browser:
   # http://localhost:3000/api/images?filename=fjord&width=300&height=200
   # http://localhost:3000/api/images?filename=fjord&width=300
   # http://localhost:3000/api/images?filename=nonexistent&width=300&height=200
   ```

3. **Code Quality Check:**
   ```bash
   npm run format # Should not produce errors
   npm run lint   # Should show only minor warnings
   ```

4. **Architecture Review:**
   - Check separation of concerns (routes vs utils)
   - Verify TypeScript implementation
   - Review error handling approach
   - Examine test coverage

### Key Implementation Details:

- **Modular Design**: Image processing separated from route handling
- **Type Safety**: Full TypeScript typing with interfaces
- **Error Handling**: Comprehensive validation and error messages
- **Testing**: Both unit and integration tests
- **Caching**: Efficient file-based caching system
- **Code Quality**: ESLint and Prettier enforcement

## 📝 License

This project is part of the Udacity Full Stack JavaScript Nanodegree program.

## 🆘 Support

If you encounter issues:

1. Check that images are in `assets/full/` directory
2. Verify all dependencies are installed (`npm install`)
3. Check console for specific error messages
4. Ensure port 3000 is available

**Project successfully completes all requirements including image processing, caching, error handling, TypeScript implementation, and comprehensive testing.** 🎉