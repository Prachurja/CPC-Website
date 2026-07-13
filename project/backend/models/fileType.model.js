import mongoose from "mongoose";

const fileTypeSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: [true, "Display name has to be provided"],
      unique: true,
      trim: true,
      minLength: [1, "Display name cannot be left empty"]
    },
    systemName: String,
    formats: {
      type: [String],
      validate: {
        validator: function (arr) {
          return arr.every(f => /^(\.[a-z0-9]+)+$/i.test(f));
        },
        message: props => {
          const invalid = props.value.filter(f => !/^(\.[a-z0-9]+)+$/i.test(f));
          return `${invalid.join(", ")} ${invalid.length > 1 ? "are" : "is"} not valid format(s)`;
        }
      }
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
    description: String
  },
  { timestamps: true }
);

const FileType = mongoose.model("FileType", fileTypeSchema);

export default FileType;