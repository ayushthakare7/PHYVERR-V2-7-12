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

/**
 * Public marketplace catalogue.
 * Only approved, available services from active user accounts are returned.
 */
export const findPublicServices = async ({ search, categoryId, subcategoryId, serviceType }) => {
  const where = {
    approvalStatus: "AVAILABLE",
    availabilityStatus: "AVAILABLE",
    category: { isActive: true },
    subcategory: { isActive: true },
    provider: { user: { status: "ACTIVE" } },
  };

  if (serviceType) where.serviceType = serviceType;
  if (categoryId) where.categoryId = categoryId;
  if (subcategoryId) where.subcategoryId = subcategoryId;

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { category: { name: { contains: search, mode: "insensitive" } } },
      { subcategory: { name: { contains: search, mode: "insensitive" } } },
      { tags: { some: { tag: { name: { contains: search, mode: "insensitive" } } } },
    ];
  }

  return prisma.service.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      provider: {
        select: { id: true, displayName: true, title: true, bio: true, profileImage: true, kycStatus: true },
      },
      location: true,
      tags: { include: { tag: { select: { name: true } } } },
      packages: {
        where: { isActive: true },
        orderBy: { price: "asc" },
        take: 3,
      },
      gallery: {
        where: { type: "IMAGE" },
        orderBy: { sortOrder: "asc" },
        take: 1,
        select: { id: true, url: true, title: true },
      },
      reviews: {
        where: { status: "PUBLISHED" },
        select: { rating: true },
      },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
};

export const findPublicServiceById = async (serviceId) => {
  return prisma.service.findFirst({
    where: {
      id: serviceId,
      approvalStatus: "AVAILABLE",
      availabilityStatus: "AVAILABLE",
      category: { isActive: true },
      subcategory: { isActive: true },
      provider: { user: { status: "ACTIVE" } },
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      provider: {
        select: { id: true, displayName: true, title: true, bio: true, profileImage: true, kycStatus: true },
      },
      location: true,
      tags: { include: { tag: { select: { name: true } } } },
      packages: { where: { isActive: true }, orderBy: { price: "asc" } },
      requirements: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, question: true, type: true, required: true, options: { select: { id: true, value: true, label: true } } },
      },
      gallery: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { id: true, type: true, url: true, title: true, sortOrder: true },
      },
      availability: {
        where: { isAvailable: true },
        select: { type: true, dayOfWeek: true, startTime: true, endTime: true },
      },
      reviews: { where: { status: "PUBLISHED" }, select: { rating: true } },
    },
  });
};
