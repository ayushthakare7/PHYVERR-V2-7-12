const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB
const MAX_PDF_SIZE = 20 * 1024 * 1024; // 20 MB

const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/mov",
  "video/quicktime",
];

const PDF_MIME_TYPES = [
  "application/pdf",
];

/**
 * |--------------------------------------------------------------------------
 * | Get Gallery Type
 * |--------------------------------------------------------------------------
 */

export const getGalleryType = (mimeType) => {
  if (IMAGE_MIME_TYPES.includes(mimeType)) {
    return "IMAGE";
  }

  if (VIDEO_MIME_TYPES.includes(mimeType)) {
    return "VIDEO";
  }

  if (PDF_MIME_TYPES.includes(mimeType)) {
    return "PDF";
  }

  throw new Error(
    "Unsupported file type. Only images, videos and PDF files are allowed."
  );
};

/**
 * |--------------------------------------------------------------------------
 * | Validate Gallery File
 * |--------------------------------------------------------------------------
 */

export const validateGalleryFile = (file) => {
  if (!file) {
    throw new Error("Gallery file is required");
  }

  const { mimetype, size } = file;

  const type = getGalleryType(mimetype);

  if (type === "IMAGE" && size > MAX_IMAGE_SIZE) {
    throw new Error("Image size cannot exceed 10 MB");
  }

  if (type === "VIDEO" && size > MAX_VIDEO_SIZE) {
    throw new Error("Video size cannot exceed 100 MB");
  }

  if (type === "PDF" && size > MAX_PDF_SIZE) {
    throw new Error("PDF size cannot exceed 20 MB");
  }

  return type;
};

/**
 * |--------------------------------------------------------------------------
 * | Allowed MIME Types
 * |--------------------------------------------------------------------------
 */

export const allowedGalleryMimeTypes = [
  ...IMAGE_MIME_TYPES,
  ...VIDEO_MIME_TYPES,
  ...PDF_MIME_TYPES,
];