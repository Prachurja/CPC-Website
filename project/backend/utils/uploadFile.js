import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

const uploadFile = (file) => {
  return new Promise((resolve, reject) => {
    const cloudinaryStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(file.buffer).pipe(cloudinaryStream);
  });
};

export default uploadFile;