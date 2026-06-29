import { ALLOWED_FORMATS } from "../../constants/contentFormats.js";

function validateFileFormats(expectedFormats) {
  return (req, res, next) => {
    const messages = [];

    const check = (file, fieldname, expectedType) => {
      const types = Array.isArray(expectedType) ? expectedType : [expectedType];
      const fileFormat = file.mimetype.split("/")[1];
      const allowed = types.flatMap((type) => ALLOWED_FORMATS[type]);

      if (!allowed.includes(fileFormat)) {
        const typeLabel = types.join(" or ");
        messages.push(
          `${fieldname} must be a ${typeLabel} (accepted: ${allowed.join(", ")}), but received: ${fileFormat}`
        );
      }
    };

    // multer.single()
    if (req.file) {
      const expectedType = expectedFormats[req.file.fieldname];
      if (expectedType) check(req.file, req.file.fieldname, expectedType);
    }

    // multer.array()
    else if (Array.isArray(req.files)) {
      req.files.forEach((file, index) => {
        const expectedType = expectedFormats[file.fieldname];
        if (expectedType) check(file, `${file.fieldname}[${index}]`, expectedType);
      });
    }

    // multer.fields()
    else if (req.files && typeof req.files === "object") {
      for (const [fieldname, files] of Object.entries(req.files)) {
        const expectedType = expectedFormats[fieldname];
        if (!expectedType) continue;
        files.forEach((file, index) => {
          check(file, files.length === 1 ? fieldname : `${fieldname}[${index}]`, expectedType);
        });
      }
    }

    if (messages.length > 0) {
      return res.status(400).json({ success: false, message: messages });
    }

    next();
  };
}

export default validateFileFormats;