import mongoose from "mongoose";
import LevelStatus from "./levelStatus.model.js";

const levelSubmissionSchema = new mongoose.Schema(
  {
    submissionRequirement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubmissionRequirement",
      required: [true, "Submission requirement is required."],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
    },
    attachment: {
      type: {
        url: {
          type: String,
          required: [true, "Attachment URL is required."],
        },
        publicId: {
          type: String,
          required: [true, "Attachment public ID is required."],
        },
        format: {
          type: String,
          default: "",
        },
        fileName: {
          type: String,
          default: "",
        },
      },
      required: [true, "Attachment is required."],
    },
    levelStatus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LevelStatus",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

levelSubmissionSchema.pre("save", async function (next) {
  if (!this.isNew || this.levelStatus) {
    return next();
  }

  const pendingStatus = await LevelStatus.findOne({
    systemName: "pending",
  });

  if (!pendingStatus) {
    return next(new Error("pending LevelStatus not found."));
  }

  this.levelStatus = pendingStatus._id;
  next();
});

export default mongoose.model("LevelSubmission", levelSubmissionSchema);