import mongoose from "mongoose";

const { Schema } = mongoose;

const tagSchema = new Schema(
  {
    displayName: {
      type: String,
      required: [true, "Tutorial type name is required"],
      trim: true,
      minLength: [1, "Tutorial type name cannot be empty"],
      unique: true
    },

    systemName: {
        type: String
    },

    color: {
      type: String,
      required: [true, "Color is required"],
      match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Color must be a valid hex code (e.g. #fff or #1a2b3c)"],
    },

    contentAllowed: {
      type: Boolean,
      default: false
    },

    submissionAllowed: {
      type: Boolean,
      default: true
    },

    editPermissions: {
        type: {
            renamable: {
                type: Boolean,
                default: true
            },
            deletable: {
                type: Boolean,
                default: true
            },
            colorChangeable: {
                type: Boolean,
                default: true
            }
        }
    }
  },
  { timestamps: true }
);

tagSchema.index({ displayName: 1, __t: 1 }, { unique: true });

const Tag = mongoose.model("Tag", tagSchema);

export default Tag;