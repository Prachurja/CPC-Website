import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

const uploadFile = (file, resourceType) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const cloudinaryStream = cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve(result);
      }
    );

    streamifier.createReadStream(Buffer.from(file.buffer)).pipe(cloudinaryStream);
  });
};

export default uploadFile;