import mongoose from "mongoose";

const tutorialProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    tutorial: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tutorial",
      required: [true, "Tutorial is required."],
    },

    currentView: {
      type: {
        section: {
          type: String,
          enum: {
            values: ["levels", "settings", "files"],
            message:
              "Section must be either 'levels', 'settings', or 'files'.",
          },
          default: "levels",
        },

        levelId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Level",
        },

        at: {
          type: Date,
        },

        mode: {
          type: String,
          enum: {
            values: ["student", "teacher", "guest"],
            message: "Mode must be either 'student', 'teacher', or 'guest'.",
          },
          default: "guest",
        },
      },

      required: [true, "Current view is required."],

      validate: [
        {
          validator: function (value) {
            if (!value) return true;

            const hasLevel = Boolean(value.section);
            const hasViewedAt = Boolean(value.at);

            return hasLevel === hasViewedAt;
          },

          message:
            "'section' and 'at' must be provided together.",
        },
      ],
    },
    earnedPoints: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "TutorialProgress",
  tutorialProgressSchema
);