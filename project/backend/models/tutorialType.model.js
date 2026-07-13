import mongoose from "mongoose";
import Tag from "./tag.model.js"

const { Schema } = mongoose;

const tutorialTypeSchema = new Schema(
  {
    submissionDescription: String,
    fileTypes: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "FileType",
        },
      ]
    }
  },
  { timestamps: true }
);

const TutorialType = Tag.discriminator("TutorialType", tutorialTypeSchema);

export default TutorialType;