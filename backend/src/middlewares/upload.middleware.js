import multer from "multer";

const storage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    return cb(
      new Error("Only image files are allowed"),
      false
    );
  }

  cb(null, true);
};

const mediaFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/",
    "video/",
    "application/pdf",
  ];

  const isAllowed = allowedTypes.some((type) =>
    file.mimetype.startsWith(type)
  );

  if (!isAllowed) {
    return cb(
      new Error("Unsupported file type"),
      false
    );
  }

  cb(null, true);
};

export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export const uploadMediaFiles = multer({
  storage,
  fileFilter: mediaFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
  },
});