import uploadFile from "../../utils/uploadFile.utils.js";

async function cloudinaryUpload(req, res, next) {
  let resourceType;
  try {
    req.uploadedFiles = {};

    for (const [fieldname, files] of Object.entries(req.files)) {
      const filesArray = Array.isArray(files) ? files : [files];

      resourceType = req.cloudinaryResourceTypes?.[fieldname];
      if (!resourceType) {
        return next(new Error(`No cloudinaryResourceType configured for field "${fieldname}"`));
      }

      const results = await Promise.all(
        filesArray.map(async (file) => {
          const result = await uploadFile(file.buffer, resourceType);
          return {
            ...result,
            custom: file.custom,
          };
        })
      );

      const uploadedFiles = results.map((result) => ({
        url: result.secure_url,
        publicId: result.public_id,
        format: result.custom?.format ?? '.' + result.format,
        fileName: result.custom?.fileName,
        custom: result.custom,
      }));

      req.uploadedFiles[fieldname] =
        uploadedFiles.length === 1 ? uploadedFiles[0] : uploadedFiles;
    }

    next();
  } catch (error) {
    if (error.http_code === 400 && error.message?.includes("Invalid image file")) {
      // Corrupted/unsupported file — Cloudinary always reports "image" here,
      // so word the message off the configured resource type instead
      const label = resourceType === "raw" ? "file" : resourceType;
      return res.status(400).json({
        success: false,
        message: `This ${label} appears to be corrupted or damaged. Please try re-exporting/re-saving it, or upload a different file.`,
      });
    }

    // Other upload errors (network, quota, etc.) fall through to the global handler
    next(error);
  }
}

export default cloudinaryUpload;