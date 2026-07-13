const mongoose = require("mongoose");

const tutorialProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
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
      },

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
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "TutorialProgress",
  tutorialProgressSchema
);