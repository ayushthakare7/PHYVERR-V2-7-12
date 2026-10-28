import cloudinary from "../config/cloudinary.js";

/**
 * |--------------------------------------------------------------------------
 * | UPLOAD BUFFER TO CLOUDINARY
 * |--------------------------------------------------------------------------
 */

export const uploadBufferToCloudinary = async (
  buffer,
  options = {}
) => {
  return new Promise((resolve, reject) => {
    const uploadStream =
      cloudinary.uploader.upload_stream(
        options,
        (error, result) => {
          if (error) {
            return reject(error);
          }

          resolve(result);
        }
      );

    uploadStream.end(buffer);
  });
};

/**
 * |--------------------------------------------------------------------------
 * | DELETE FILE FROM CLOUDINARY
 * |--------------------------------------------------------------------------
 */

export const deleteFromCloudinary = async (
  publicId,
  resourceType = "image"
) => {
  return cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: resourceType,
    }
  );
};