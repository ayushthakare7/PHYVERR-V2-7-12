export const MEDIA_RESOURCE_TYPES = {
  IMAGE: "image",
  VIDEO: "video",
  RAW: "raw",
  AUTO: "auto",
};

export const MEDIA_FOLDERS = {
  PROFILE: "profiles",
  SERVICE: "services",
  PORTFOLIO: "portfolio",
  KYC: "kyc",
  CHAT: "chat",
};

export const isValidResourceType = (resourceType) => {
  return Object.values(MEDIA_RESOURCE_TYPES).includes(resourceType);
};

export const getMediaFolder = (type, userId, resourceId = null) => {
  switch (type) {
    case MEDIA_FOLDERS.PROFILE:
      return `phyverr/profiles/${userId}`;

    case MEDIA_FOLDERS.SERVICE:
      return resourceId
        ? `phyverr/services/${resourceId}`
        : `phyverr/services/${userId}`;

    case MEDIA_FOLDERS.PORTFOLIO:
      return resourceId
        ? `phyverr/portfolio/${resourceId}`
        : `phyverr/portfolio/${userId}`;

    case MEDIA_FOLDERS.KYC:
      return `phyverr/kyc/${userId}`;

    case MEDIA_FOLDERS.CHAT:
      return resourceId
        ? `phyverr/chat/${resourceId}`
        : `phyverr/chat/${userId}`;

    default:
      throw new Error(`Invalid media folder type: ${type}`);
  }
};