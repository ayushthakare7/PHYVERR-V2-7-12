import prisma from "../db.js";

export const findUserById = async (userId) => {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
  });
};

export const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
  });
};

export const findUserByUsername = async (username) => {
  return prisma.user.findUnique({
    where: {
      username,
    },
  });
};

export const findUserByPhone = async (phone) => {
  return prisma.user.findUnique({
    where: {
      phone,
    },
  });
};

export const findUserByEmailOrUsername = async (
  identifier
) => {
  return prisma.user.findFirst({
    where: {
      OR: [
        {
          email: identifier.toLowerCase(),
        },
        {
          username: identifier,
        },
      ],
    },
  });
};

export const createUser = async ({
  username,
  email,
  passwordHash,
  phone,
  role = "CLIENT",
}) => {
  return prisma.user.create({
    data: {
      username,
      email: email.toLowerCase(),
      passwordHash,
      phone,
      role,
    },
  });
};

export const updateUser = async (
  userId,
  data
) => {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data,
  });
};

export const markEmailVerified = async (
  userId
) => {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      emailVerified: true,
    },
  });
};

export const updateLastLogin = async (
  userId
) => {
  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      lastLoginAt: new Date(),
    },
  });
};

export const createSession = async ({
  userId,
  tokenHash,
  expiresAt,
}) => {
  return prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });
};

export const findSessionByTokenHash = async (
  tokenHash
) => {
  return prisma.session.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: true,
    },
  });
};

export const deleteSession = async (
  sessionId
) => {
  return prisma.session.delete({
    where: {
      id: sessionId,
    },
  });
};

export const deleteAllUserSessions = async (
  userId
) => {
  return prisma.session.deleteMany({
    where: {
      userId,
    },
  });
};