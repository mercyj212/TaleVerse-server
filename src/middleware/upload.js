import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// .glb model storage
const modelStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'storylab/models',
    resource_type: 'raw',
    allowed_formats: ['glb', 'gltf'],
  },
});

// Image storage
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'storylab/images',
    resource_type: 'image',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  },
});

const fileSizeLimit = 50 * 1024 * 1024; // 50MB max

export const uploadModel = multer({
  storage: modelStorage,
  limits: { fileSize: fileSizeLimit },
  fileFilter: (req, file, cb) => {
    if (['model/gltf-binary', 'application/octet-stream', 'application/json'].includes(file.mimetype) || file.originalname.endsWith('.glb')) {
      cb(null, true);
    } else {
      cb(new Error(`Only .glb files are allowed. Got mimetype: ${file.mimetype}`), false);
    }
  },
});

export const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});
