import * as serviceGalleryRepository from "../repositories/serviceGallery.repository.js";
import * as serviceRepository from "../repositories/service.repository.js";
import * as serviceProviderRepository from "../repositories/serviceProvider.repository.js";

import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} from "./cloudinary.service.js";

import {
  validateGalleryFile,
} from "../utils/gallery.utils.js";

/**
 * |--------------------------------------------------------------------------
 * | CHECK SERVICE OWNERSHIP
 * |--------------------------------------------------------------------------
 */

const getProviderService = async (serviceId, userId) => {
  const service =
    await serviceRepository.findServiceById(serviceId);

  if (!service) {
    throw new Error("Service not found");
  }

  const providerProfile =
    await serviceProviderRepository.findProviderProfileByUserId(userId);

  if (!providerProfile) {
    throw new Error("Service provider profile not found");
  }

  if (service.providerId !== providerProfile.id) {
    throw new Error(
      "You are not authorized to manage this service gallery"
    );
  }

  return service;
};

/**
 * |--------------------------------------------------------------------------
 * | CREATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const createGalleryItem = async (
  serviceId,
  userId,
  file,
  data = {}
) => {
  await getProviderService(serviceId, userId);

  /**
   * Validate file and determine gallery type.
   *
   * IMAGE
   * VIDEO
   * PDF
   */

  const type = validateGalleryFile(file);

  /**
   * Cloudinary resource type.
   */

  const resourceType =
    type === "VIDEO"
      ? "video"
      : type === "PDF"
        ? "raw"
        : "image";

  /**
   * Upload folder.
   */

  const folder =
    `phyverr/services/${serviceId}/gallery`;

  /**
   * Upload file to Cloudinary.
   */

  const uploadResult =
    await uploadBufferToCloudinary(
      file.buffer,
      {
        folder,
        resource_type: resourceType,
      }
    );

  /**
   * Save Cloudinary metadata in database.
   */

  try {
    const galleryItem =
      await serviceGalleryRepository.createGalleryItem({
        serviceId,

        type,

        url: uploadResult.secure_url,

        publicId: uploadResult.public_id,

        resourceType: uploadResult.resource_type,

        title: data.title || null,

        fileName:
          file.originalname || null,

        mimeType:
          file.mimetype || null,

        fileSize:
          file.size || null,

        sortOrder:
          data.sortOrder ?? 0,
      });

    return galleryItem;
  } catch (error) {
    /**
     * Database failed after Cloudinary upload.
     *
     * Remove uploaded file so that
     * Cloudinary does not contain an orphan file.
     */

    try {
      await deleteFromCloudinary(
        uploadResult.public_id,
        uploadResult.resource_type
      );
    } catch (cleanupError) {
      console.error(
        "Failed to cleanup Cloudinary file:",
        cleanupError
      );
    }

    throw error;
  }
};

/**
 * |--------------------------------------------------------------------------
 * | GET SERVICE GALLERY
 * |--------------------------------------------------------------------------
 */

export const getServiceGallery = async (
  serviceId
) => {
  const service =
    await serviceRepository.findServiceById(
      serviceId
    );

  if (!service) {
    throw new Error("Service not found");
  }

  return serviceGalleryRepository.findGalleryByServiceId(
    serviceId
  );
};

/**
 * |--------------------------------------------------------------------------
 * | UPDATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const updateGalleryItem = async (
  serviceId,
  galleryId,
  userId,
  data
) => {
  await getProviderService(
    serviceId,
    userId
  );

  const galleryItem =
    await serviceGalleryRepository.findGalleryItemById(
      galleryId
    );

  if (!galleryItem) {
    throw new Error(
      "Gallery item not found"
    );
  }

  if (galleryItem.serviceId !== serviceId) {
    throw new Error(
      "Gallery item does not belong to this service"
    );
  }

  return serviceGalleryRepository.updateGalleryItem(
    galleryId,
    data
  );
};

/**
 * |--------------------------------------------------------------------------
 * | DELETE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const deleteGalleryItem = async (
  serviceId,
  galleryId,
  userId
) => {
  await getProviderService(
    serviceId,
    userId
  );

  const galleryItem =
    await serviceGalleryRepository.findGalleryItemById(
      galleryId
    );

  if (!galleryItem) {
    throw new Error(
      "Gallery item not found"
    );
  }

  if (galleryItem.serviceId !== serviceId) {
    throw new Error(
      "Gallery item does not belong to this service"
    );
  }

  /**
   * Delete file from Cloudinary first.
   */

  try {
    await deleteFromCloudinary(
      galleryItem.publicId,
      galleryItem.resourceType
    );
  } catch (error) {
    console.error(
      "Cloudinary delete failed:",
      error
    );

    throw new Error(
      "Failed to delete file from Cloudinary"
    );
  }

  /**
   * Delete database record.
   */

  return serviceGalleryRepository.deleteGalleryItem(
    galleryId
  );
};