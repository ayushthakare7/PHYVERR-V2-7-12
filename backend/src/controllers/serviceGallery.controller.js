import * as serviceGalleryService from "../services/serviceGallery.service.js";

/**
 * |--------------------------------------------------------------------------
 * | CREATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const createGalleryItem = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const galleryItem =
      await serviceGalleryService.createGalleryItem(
        serviceId,
        req.user.id,
        req.file,
        req.body
      );

    return res.status(201).json({
      success: true,
      message: "Gallery item uploaded successfully",
      data: galleryItem,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * |--------------------------------------------------------------------------
 * | GET SERVICE GALLERY
 * |--------------------------------------------------------------------------
 */

export const getServiceGallery = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const gallery =
      await serviceGalleryService.getServiceGallery(
        serviceId
      );

    return res.status(200).json({
      success: true,
      data: gallery,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * |--------------------------------------------------------------------------
 * | UPDATE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const updateGalleryItem = async (req, res) => {
  try {
    const { serviceId, galleryId } = req.params;

    const galleryItem =
      await serviceGalleryService.updateGalleryItem(
        serviceId,
        galleryId,
        req.user.id,
        req.body
      );

    return res.status(200).json({
      success: true,
      message: "Gallery item updated successfully",
      data: galleryItem,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * |--------------------------------------------------------------------------
 * | DELETE GALLERY ITEM
 * |--------------------------------------------------------------------------
 */

export const deleteGalleryItem = async (req, res) => {
  try {
    const { serviceId, galleryId } = req.params;

    await serviceGalleryService.deleteGalleryItem(
      serviceId,
      galleryId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Gallery item deleted successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};