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
      packages:true,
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

export const publishService = async (serviceId) => {
  return prisma.service.update({
    where: {
      id: serviceId,
    },

    data: {
      approvalStatus: "PENDING_REVIEW",
      publishedAt: new Date(),
    },
  });
};

// Admin: get pending services
export const findPendingServices = async () => {
  return prisma.service.findMany({
    where: {
      approvalStatus: "PENDING_REVIEW",
    },

    include: {
      category: true,
      subcategory: true,

      provider: {
        select: {
          id: true,
          userId: true,
          displayName: true,
          title: true,
          bio: true,
          profileImage: true,
          gender: true,
          providerStatus: true,
          kycStatus: true,
          gstStatus: true,
        },
      },

      _count: {
        select: {
          requirements: true,
          gallery: true,
          packages: true,
          availability: true,
        },
      },
    },

    orderBy: {
      createdAt: "asc",
    },
  });
};


// Admin: get complete service
export const findServiceForAdmin = async (serviceId) => {
  return prisma.service.findUnique({
    where: {
      id: serviceId,
    },

    include: {
      category: true,
      subcategory: true,

      tags: true,

      provider: {
        select: {
          id: true,
          userId: true,
          displayName: true,
          title: true,
          bio: true,
          profileImage: true,
          gender: true,
          providerStatus: true,
          kycStatus: true,
          gstStatus: true,
        },
      },

      requirements: {
        include: {
          options: true,
        },
        orderBy: {
          sortOrder: "asc",
        },
      },

      gallery: {
        orderBy: [
          {
            sortOrder: "asc",
          },
          {
            createdAt: "asc",
          },
        ],
      },

      packages: true,

      availability: {
        orderBy: {
          createdAt: "asc",
        },
      },

      location: true,
    },
  });
};


// Admin: approve service
export const approveService = async (serviceId) => {
  return prisma.service.update({
    where: {
      id: serviceId,
    },

    data: {
      approvalStatus: "AVAILABLE",
      rejectionReason: null,
    },
  });
};


// Admin: reject service
export const rejectService = async (serviceId, reason) => {
  return prisma.service.update({
    where: {
      id: serviceId,
    },

    data: {
      approvalStatus: "REJECTED",
      rejectionReason: reason,
    },
  });
};