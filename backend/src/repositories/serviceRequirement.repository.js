import prisma from "../db.js";

/**
 * Create requirement with options
 */
export const createRequirementWithOptions = async (
  requirementData,
  options
) => {
  return prisma.serviceRequirement.create({
    data: {
      ...requirementData,

      options: {
        create: options,
      },
    },

    include: {
      options: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
};

/**
 * Find requirement by ID
 */
export const findRequirementById = async (
  requirementId
) => {
  return prisma.serviceRequirement.findUnique({
    where: {
      id: requirementId,
    },

    include: {
      options: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
};

/**
 * Find all requirements for a service
 */
export const findRequirementsByServiceId = async (
  serviceId
) => {
  return prisma.serviceRequirement.findMany({
    where: {
      serviceId,
    },

    include: {
      options: {
        orderBy: {
          sortOrder: "asc",
        },
      },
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

/**
 * Update requirement
 */
export const updateRequirement = async (
  requirementId,
  data
) => {
  return prisma.serviceRequirement.update({
    where: {
      id: requirementId,
    },

    data,

    include: {
      options: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
};

/**
 * Update requirement and replace options
 */
export const updateRequirementWithOptions = async (
  requirementId,
  requirementData,
  options
) => {
  return prisma.$transaction(async (tx) => {
    await tx.serviceRequirement.update({
      where: {
        id: requirementId,
      },

      data: requirementData,
    });

    await tx.requirementOption.deleteMany({
      where: {
        requirementId,
      },
    });

    if (options.length > 0) {
      await tx.requirementOption.createMany({
        data: options.map((option) => ({
          requirementId,
          value: option.value,
          label: option.label,
          sortOrder: option.sortOrder ?? 0,
        })),
      });
    }

    return tx.serviceRequirement.findUnique({
      where: {
        id: requirementId,
      },

      include: {
        options: {
          orderBy: {
            sortOrder: "asc",
          },
        },
      },
    });
  });
};

/**
 * Delete requirement
 *
 * RequirementOption records are automatically deleted
 * because of onDelete: Cascade in Prisma schema.
 */
export const deleteRequirement = async (
  requirementId
) => {
  return prisma.serviceRequirement.delete({
    where: {
      id: requirementId,
    },
  });
};