import mongoose from "mongoose";

const fileTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: [true, "A fileType already exists with this name"]
    },
    displayName: String,
    formats: {
      type: [String],
      required: true,
    },
    submissionExcluded: {
        type: Boolean,
        default: false
    },
    icon: {
      publicId: String,
      format: String,
      url: String,
    },
  },
  { timestamps: true }
);

const FileType = mongoose.model("FileType", fileTypeSchema);

export default FileType;