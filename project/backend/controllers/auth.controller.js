import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.utils.js";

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

    const missingFields = [];

    if (!fullName) missingFields.push("fullName");
    if (!graduationYear) missingFields.push("graduationYear");
    if (!joinedSession) missingFields.push("joinedSession");
    if (!email) missingFields.push("email");
    if (!password) missingFields.push("password");

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
        missingFields,
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const profilePicture =
      req.uploadedUrls?.profilePicture;

    const hackerrankProfileScreenshot =
      req.uploadedUrls?.hackerrankProfileScreenshot;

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

    const user = await User.create(userData);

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

    if (!email || !password  || temporary === undefined) {
      return res.status(400).json({
        success: false,
        message: "Email and password and temporary are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatches =
      await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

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
      message: "Login successful"
    });
  } catch (error) {
    next(error)
  }
};