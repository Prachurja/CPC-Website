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
      default: "",
    },

    thumbnail: {
      url: String,
      publicId: String,
      format: {
        type: String,
        default: "",
      },
      fileName: {
        type: String,
        default: "",
      },
      mode: {
        type: String,
        enum: ["light", "dark"],
        default: "dark",
      },
    },

    tutorialType: {
      type: Schema.Types.ObjectId,
      ref: "TutorialType",
      required: [true, "Tutorial type is required"],
    },

    fileTypes: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Tag",
        },
      ],
      required: [true, "File types are required"],
      validate: {
        validator: (v) => v.length >= 1,
        message: "At least one file type is required",
      },
      default: [],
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

    authors: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },

    visibility: {
      type: String,
      enum: {
        values: ["public", "hidden"],
        message: "Platform must be either 'public' or 'hidden'",
      },
      default: "hidden"
    },

    classDate: Date,

    maxPoints: {
      type: Number,
      default: 0,
      min: 0,
    }
  },
  { timestamps: true }
);

const Tutorial = mongoose.model("Tutorial", tutorialSchema);

export default Tutorial;