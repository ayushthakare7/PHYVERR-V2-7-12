import prisma from "../db.js";



export const createGalleryItem = async (data) => {
  return prisma.serviceGallery.create({
    data,
  });
};


export const findGalleryItemById = async (galleryId) => {
  return prisma.serviceGallery.findUnique({
    where: {
      id: galleryId,
    },
  });
};


export const findGalleryByServiceId = async (serviceId) => {
  return prisma.serviceGallery.findMany({
    where: {
      serviceId,
    },

    orderBy: [
      {
        sortOrder: "asc",
      },
      {
        createdAt: "asc",
      },
    ],
  });
};



export const updateGalleryItem = async (galleryId, data) => {
  return prisma.serviceGallery.update({
    where: {
      id: galleryId,
    },

    data,
  });
};


export const deleteGalleryItem = async (galleryId) => {
  return prisma.serviceGallery.delete({
    where: {
      id: galleryId,
    },
  });
};