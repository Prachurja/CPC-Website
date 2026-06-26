import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.utils.js";
import bcrypt from "bcrypt";

export const signup = async (req, res, next) => {
  try {
    const {
      fullName,
      graduationYear,
      joinedSession,
      email,
      password,
      temporary,
      mainHackerrankUsername,
    } = req.body;

    const existingUser = email ? await User.findOne({
      email: email.toLowerCase(),
    }) : false

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const profilePicture =
      req.uploadedFiles?.profilePicture;

    const hackerrankProfileScreenshot =
      req.uploadedFiles?.hackerrankProfileScreenshot;

    const userData = {
      fullName,
      graduationYear,
      joinedSession,
      email: email.toLowerCase(),
      password,
    };

    if (profilePicture) {
      userData.profilePicture = profilePicture;
    }

    if (
      mainHackerrankUsername ||
      hackerrankProfileScreenshot
    ) {
      userData.hackerrankProfile = {
        username: mainHackerrankUsername,
        screenshot: hackerrankProfileScreenshot,
      };
    }

    const user = new User(userData);
    await user.validate()

    user.password = await bcrypt.hash(password,10);
    await user.save({ validateBeforeSave: false })

    const token = generateToken(
      user._id,
      Boolean(temporary)
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days in ms
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user
    });
  } catch (error) {
    next(error)
  }
};

export const login = async (req, res, next) => {
  try {
    const {
      email,
      password,
      temporary,
    } = req.body;

    const message = []

    if (!email || !password  || temporary === undefined) {
      message.push("Email, password and temporary are required")
    }

    if (email) {
      const user = await User.findOne({
        email: email.toLowerCase(),
      }).select("+password");

      if (!user) {
        message.push("Invalid email or password");
      }

      else if (password) {
        const passwordMatches =
          await user.comparePassword(password);

        if (!passwordMatches) {
          message.push("Invalid email or password");
        }

        else {
          const token = generateToken(
            user._id,
            Boolean(temporary)
          );

          res.cookie('token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days in ms
          });

          return res.status(200).json({
            success: true,
            message: "Login successful",
            user
          });
        }
      }
    }

    return res.status(400).json({
      success: false,
      message
    });
  } catch (error) {
    next(error)
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    return res.json({ success: true, user });
  }

  catch(error) {
    next(error)
  }

};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie("token")
    return res.json({ success: true, message: "You've been successfully logged out" })
  }

  catch(error) {
    next(error)
  }
}