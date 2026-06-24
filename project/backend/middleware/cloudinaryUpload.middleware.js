import uploadFile from "../utils/uploadFile.utils.js";

async function cloudinaryUpload(req, res, next) {
  try {
    req.uploadedFiles = {};

    // multer.single()
    if (req.file) {
      const result = await uploadFile(
        req.file.buffer,
        req.file.mimetype
      );

      req.uploadedFiles[req.file.fieldname] = {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
      };

      return next();
    }

    // multer.array()
    if (Array.isArray(req.files)) {
      const results = await Promise.all(
        req.files.map((file) =>
          uploadFile(file.buffer, file.mimetype)
        )
      );

      if (req.files.length > 0) {
        req.uploadedFiles[req.files[0].fieldname] = results.map(
          (result) => ({
            url: result.secure_url,
            publicId: result.public_id,
            format: result.format,
          })
        );
      }

      return next();
    }

    // multer.fields()
    if (req.files && typeof req.files === "object") {
      for (const [fieldName, files] of Object.entries(req.files)) {
        const results = await Promise.all(
          files.map((file) =>
            uploadFile(file.buffer, file.mimetype)
          )
        );

        const uploadedFiles = results.map((result) => ({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
        }));

        req.uploadedFiles[fieldName] =
          uploadedFiles.length === 1
            ? uploadedFiles[0]
            : uploadedFiles;
      }

      return next();
    }

    next();
  } catch (error) {
    next(error);
  }
}

export default cloudinaryUpload;