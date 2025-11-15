import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import config from '../config';
import { ValidationError } from '../utils/errors';

// Ensure upload directory exists
const uploadDir = config.upload.localPath;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * File storage configuration
 * Production: Use S3-compatible storage
 * Development: Local file system
 */
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: Function) => {
    const uploadType = req.path.includes('avatar') ? 'avatars' : 'workouts';
    const dest = path.join(uploadDir, uploadType);
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    cb(null, dest);
  },
  filename: (req: Request, file: Express.Multer.File, cb: Function) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

/**
 * File filter for image uploads
 */
const imageFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (config.upload.allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`Invalid file type. Allowed: ${config.upload.allowedImageTypes.join(', ')}`));
  }
};

/**
 * File filter for video uploads
 */
const videoFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (config.upload.allowedVideoTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`Invalid file type. Allowed: ${config.upload.allowedVideoTypes.join(', ')}`));
  }
};

/**
 * Multer middleware for image uploads (avatars, workout images)
 */
export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});

/**
 * Multer middleware for video uploads (workout videos)
 */
export const uploadVideo = multer({
  storage,
  fileFilter: videoFilter,
  limits: {
    fileSize: config.upload.maxFileSize * 10, // 100MB for videos
  },
});

/**
 * S3 upload helper (placeholder - implement with AWS SDK)
 * Production: Use this instead of local storage
 */
export const uploadToS3 = async (file: Express.Multer.File, folder: string): Promise<string> => {
  // TODO: Implement S3 upload
  // const s3 = new AWS.S3({ ... });
  // const key = `${folder}/${Date.now()}-${file.originalname}`;
  // await s3.putObject({ Bucket: config.upload.s3.bucket, Key: key, Body: file.buffer });
  // return `https://${config.upload.s3.bucket}.s3.${config.upload.s3.region}.amazonaws.com/${key}`;
  throw new Error('S3 upload not implemented. Set S3_BUCKET env var and implement uploadToS3 function.');
};

/**
 * Virus scanning placeholder
 * Production: Integrate with ClamAV, AWS Macie, or similar service
 */
export const scanFile = async (filePath: string): Promise<boolean> => {
  // TODO: Implement virus scanning
  // Example: Use ClamAV, AWS Macie, or third-party service
  return true; // Placeholder - always pass
};

