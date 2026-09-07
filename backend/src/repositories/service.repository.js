import prisma from "../db.js";


export const createService = async (tx, data) => {
  return tx.service.create({
    data,
  });
};

export const findServiceById = async (serviceId) => {
  return prisma.service.findUnique({
    where: {
      id: serviceId,
    },

    include: {
      provider:true,
      category: true,
      subcategory: true,
      tags: true,
      gallery: true,
      requirements: true,
      location:true,
    },
  });
};


export const findServicesByProviderId = async (providerId) => {
  return prisma.service.findMany({
    where: {
      providerId,
    },

    include: {
      category: true,
      subcategory: true,
      tags: true,
      location:true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};


export const findCategoryById = async (categoryId) => {
  return prisma.category.findUnique({
    where: {
      id: categoryId,
    },
  });
};


export const findSubcategoryById = async (subcategoryId) => {
  return prisma.subcategory.findUnique({
    where: {
      id: subcategoryId,
    },
  });
};


export const updateService = async (
  serviceId,
  data
) => {
  return prisma.service.update({
    where: {
      id: serviceId,
    },

    data,
  });
};


export const deleteService = async (
  serviceId
) => {
  return prisma.service.delete({
    where: {
      id: serviceId,
    },
  });
};