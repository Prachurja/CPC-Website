import sharp from 'sharp';

/**
 * applyImageMode
 *
 * Middleware that inspects each uploaded image's overall luminance and
 * applies a 'light' | 'dark' mode onto file.custom.mode.
 *
 * Assumes req.files is ALWAYS an object keyed by fieldname, where each
 * value is either a single file object or an array of file objects
 * (i.e. Multer configured with .fields()).
 */
async function applyImageMode(req, res, next) {
  try {
    const filesByField = req.files || {};

    // Flatten every field's file(s) into one list of file objects to process,
    // regardless of whether that field held a single file or an array.
    const allFiles = Object.values(filesByField).flatMap((value) =>
      Array.isArray(value) ? value : [value]
    );

    await Promise.all(
      allFiles.map(async (file) => {
        if (!file || !file.buffer) return;

        const { channels } = await sharp(file.buffer).stats();

        const luminance =
          0.2126 * channels[0].mean +
          0.7152 * channels[1].mean +
          0.0722 * channels[2].mean;

        file.custom = {
          ...file.custom,
          mode: luminance > 128 ? 'light' : 'dark',
        };
      })
    );

    next();
  } catch (err) {
    next(err);
  }
}

export default applyImageMode;
