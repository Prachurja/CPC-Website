import multer from "multer";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
});

async function handleMulterUpload(req, res, next) {
  try {
    const configs = req.multerUploadConfigs;
    if (!configs || !configs.length) {
      return res.status(500).json({ success: false, message: "No multer upload configs provided" });
    }

    const fields = configs.map(({ fieldName }) => ({ name: fieldName }));

    // --- MULTER PASS ---
    await new Promise((resolve, reject) => {
      multerUpload.fields(fields)(req, res, (err) => {
        if (err) return reject(err);
        resolve();
      });
    }).catch((err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: `${err.field} exceeds the maximum file size of ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
          });
        }
        return res.status(400).json({ success: false, message: err.message });
      }
      console.error(`[handleMulterUpload] Unexpected error during multer processing:`, err);
      return res.status(500).json({ success: false });
    });

    if (res.headersSent) return;

    // --- RESOLVE FILE TYPES ---
    const resolvedConfigs = await Promise.all(
      configs.map(async (config) => {
        const { fieldName, resolveFileType, resolveFileTypes } = config;

        const resolver = resolveFileTypes ?? (resolveFileType ? async (req) => [await resolveFileType(req)] : null);

        let fileTypes = null;

        try {
          fileTypes = await resolver(req);
        } catch (err) {
          console.error(`[handleMulterUpload] Failed to resolve FileTypes for field "${fieldName}":`, err);
          return { ...config, fileTypes: null, resolutionFailed: true };
        }

        if (!fileTypes || fileTypes.length === 0) {
          console.error(`[handleMulterUpload] resolveFileTypes for field "${fieldName}" returned null, undefined, or an empty array`);
          return { ...config, fileTypes: null, resolutionFailed: true };
        }

        return { ...config, fileTypes, resolutionFailed: false };
      })
    );

    if (resolvedConfigs.some((c) => c.resolutionFailed)) {
      return res.status(500).json({ success: false });
    }

    // --- VALIDATION PASS ---
    const messages = [];
    req.files = req.files ?? {};

    for (const { fieldName, maxCount = 1, required = false, fileTypes } of resolvedConfigs) {
      const files = req.files[fieldName];

      // Required check
      if (!files || files.length === 0) {
        if (required) messages.push(`${fieldName} is required`);
        continue;
      }

      // maxCount check
      if (files.length > maxCount) {
        messages.push(
          `${fieldName} accepts at most ${maxCount} file${maxCount > 1 ? "s" : ""}, but received ${files.length}`
        );
        continue;
      }

      // Type check — hacky: match filename suffix against known formats
      const allowed = [...new Set(fileTypes.flatMap((ft) => ft.formats ?? []))];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const name = file.originalname.toLowerCase();

        // Preserve original filename for downstream storage/display
        file.custom = { ...file.custom, fileName: file.originalname };

        const matchedFormat = allowed.find((fmt) => name.endsWith(fmt));

        if (!matchedFormat) {
          const label = files.length === 1 ? fieldName : `${fieldName}[${i}]`;
          messages.push(
            `${label} must be one of (${allowed.join(", ")}), but received: ${file.originalname}`
          );
        } else {
          file.custom = { ...file.custom, format: matchedFormat };
        }
      }

      // Flatten if maxCount is 1
      if (maxCount === 1) {
        req.files[fieldName] = files[0];
      }
    }

    if (messages.length > 0) {
      return res.status(400).json({ success: false, message: messages });
    }

    // Stash the resolved Cloudinary resource type per field for cloudinaryUpload
    req.cloudinaryResourceTypes = Object.fromEntries(
      resolvedConfigs.map((c) => [c.fieldName, c.cloudinaryResourceType ?? "raw"])
    );

    next();
  } catch (err) {
    next(err);
  }
}

export default handleMulterUpload;