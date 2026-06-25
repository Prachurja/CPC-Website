import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "You have to provide your full name"],
      trim: true,
      minLength: 1
    },

    graduationYear: {
      type: String,
      required: [true, "You have to provide your graduation year"],
      match: [/^\d{4}$/, "Graduation year must be in YYYY format"],
    },

    profilePicture: {
      type: {
        url: {
          type: String,
        },

        publicId: {
          type: String,
        },

        format: {
          type: String,
          
        },
      },
      default: null
    },

    joinedSession: {
      type: String,
      required: [true, "You have to provide the session in which you joined CPC"],
      validate: [
        {
          validator: function (value) {
            const match = value.match(/^(\d{4})-(\d{4})$/);

            if (!match) return false;

            const firstYear = Number(match[1]);
            const secondYear = Number(match[2]);

            return secondYear === firstYear + 1;
          },
          message:
            "joinedSession must be in YYYY-YYYY format and the second year must be one greater than the first.",
        },
        {
          validator: function (value) {
            const firstYear = Number(value.split("-")[0]);
            const currentYear = new Date().getFullYear();

            return firstYear >= 2023 && firstYear <= currentYear;
          },
          message:
            "joinedSession must start from 2023 or later and cannot be beyond the current session.",
        },
      ],
    },

    email: {
      type: String,
      required: [true, "You have to provide your email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Your email is invalid"]
    },

    password: {
      type: String,
      required: [true, "You have to provide your password"],
      selected: false,
      minLength: [8, "Password must be at least 8 characters long"]
    },

    hackerrankProfile: {
      type: {
        username: {
          type: String,
          trim: true,
        },

        screenshot: {
          url: {
            type: String,
          },

          publicId: {
            type: String,
          },

          format: {
            type: String,
          },
        },

        verified: {
          type: Boolean,
          default: false,
        },
      },
      default: null,
      validate: [
        {
          validator: function (value) {
            if (!value) return true;

            const hasUsername = Boolean(value.username);
            const hasScreenshot = Boolean(
              value.screenshot?.url
            );

            return hasUsername === hasScreenshot;
          },

          message:
            "Hackerrank username and screenshot must be provided together.",
        },
      ],
    },

    role: {
      type: String,
      enum: ["student", "mentor", "supervisor"],
      default: "student",
    },

    totalPoints: {
      type: Number,
      default: 0,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    accountVerificationStatus: {
      type: String,
      enum: ["accepted", "neutral", "rejected"],
      default: "neutral",
    },
  },
  {
    timestamps: {
      createdAt: "accountCreationDate",
    },
  }
);

userSchema.methods.comparePassword = async function (
  candidatePassword
) {
  return await bcrypt.compare(
    candidatePassword,
    this.password
  );
};

const User = mongoose.model("User", userSchema);

export default User;