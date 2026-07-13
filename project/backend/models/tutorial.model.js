import mongoose from "mongoose";

const { Schema } = mongoose;

const tutorialSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Tutorial name is required"],
      trim: true,
      minLength: [1, "Tutorial name cannot be empty"],
    },

    description: {
      type: String,
      trim: true,
    },

    thumbnail: {
      url: String,
      publicId: String,
    },

    tutorialType: {
      type: Schema.Types.ObjectId,
      ref: "TutorialType",
      required: [true, "Tutorial type is required"],
    },

    levels: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Level",
        },
      ],
      default: [],
    },

    visibility: {
      type: String,
      enum: {
        values: ["public", "private", "unlisted"],
        message: "Platform must be either 'public', 'private' or 'unlisted'",
      },
      default: "private"
    },

    classDate: Date
  },
  { timestamps: true }
);

const Tutorial = mongoose.model("Tutorial", tutorialSchema);

export default Tutorial;