import mongoose from "mongoose";
import Tag from "./tag.model.js";

const fileTypeSchema = new mongoose.Schema(
  {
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
    submissionDescription: String,
    contentDescription: String,
  },
  { timestamps: true }
);

const FileType = Tag.discriminator("FileType", fileTypeSchema);

export default FileType;