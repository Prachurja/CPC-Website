import uploadFile from "../../utils/uploadFile.utils.js";

async function cloudinaryUpload(req, res, next) {
  try {
    req.uploadedFiles = {};

    for (const [fieldname, files] of Object.entries(req.files)) {
      const filesArray = Array.isArray(files) ? files : [files];

      const results = await Promise.all(
        filesArray.map((file) => uploadFile(file.buffer))
      );

      const uploadedFiles = results.map((result) => ({
        url: result.secure_url,
        publicId: result.public_id
      }));

      req.uploadedFiles[fieldname] =
        uploadedFiles.length === 1 ? uploadedFiles[0] : uploadedFiles;
    }

    next();
  } catch (error) {
    next(error);
  }
}

export default cloudinaryUpload;