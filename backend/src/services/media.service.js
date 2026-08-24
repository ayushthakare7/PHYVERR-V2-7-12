import cloudinary from "../config/cloudinary.js";

const ALLOWED_RESOURCE_TYPES = [
  "image",
  "video",
  "raw",
  "auto",
];

const uploadBuffer = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: options.resourceType || "auto",
        folder: options.folder || "phyverr",
        public_id: options.publicId,
        overwrite: options.overwrite ?? false,
        tags: options.tags,
        context: options.context,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

export const uploadMediaToCloudinary = async (buffer, options = {}) => {
  if (!buffer) {
    throw new Error("Media buffer is required");
  }

  const resourceType = options.resourceType || "auto";

  if (!ALLOWED_RESOURCE_TYPES.includes(resourceType)) {
    throw new Error("Invalid media resource type");
  }

  const result = await uploadBuffer(buffer, {
    resourceType,
    folder: options.folder || "phyverr",
    publicId: options.publicId,
    overwrite: options.overwrite,
    tags: options.tags,
    context: options.context,
  });

  return {
    assetId: result.asset_id,
    publicId: result.public_id,
    url: result.secure_url,
    resourceType: result.resource_type,
    format: result.format || null,
    width: result.width || null,
    height: result.height || null,
    duration: result.duration || null,
    bytes: result.bytes || null,
  };
};

export const deleteMedia = async ({
  publicId,
  resourceType = "image",
  invalidate = true,
}) => {
  if (!publicId) {
    throw new Error("Public ID is required");
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: "upload",
    invalidate,
  });
};