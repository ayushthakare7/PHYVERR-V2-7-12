import multer from "multer";

import {
  allowedGalleryMimeTypes,
} from "../utils/gallery.utils.js";

/**
 * |--------------------------------------------------------------------------
 * | Multer Storage
 * |--------------------------------------------------------------------------
 * |
 * | Store the file in memory because it will be uploaded
 * | directly to Cloudinary.
 * |
 */

const storage = multer.memoryStorage();

/**
 * |--------------------------------------------------------------------------
 * | File Filter
 * |--------------------------------------------------------------------------
 */

const fileFilter = (req, file, cb) => {
  if (!allowedGalleryMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error(
        "Invalid file type. Only images, videos and PDF files are allowed."
      ),
      false
    );
  }

  cb(null, true);
};

/**
 * |--------------------------------------------------------------------------
 * | Gallery Upload
 * |--------------------------------------------------------------------------
 */

export const galleryUpload = multer({
  storage,

  fileFilter,

  limits: {
    /**
     * Overall protection.
     *
     * Individual limits for IMAGE / VIDEO / PDF
     * are checked later in gallery.utils.js.
     */

    fileSize: 100 * 1024 * 1024,

    /**
     * Only one gallery file per request.
     */

    files: 1,
  },
});