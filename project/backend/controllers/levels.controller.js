import Tutorial from "../models/tutorial.model.js";
import Level from "../models/level.model.js";
import User from "../models/user.model.js";
import Tag from "../models/tag.model.js";
import LevelProgress from "../models/levelProgress.model.js";
import { addCumulativeMaxPoints } from "../utils/addCumulativeMaxPoints.utils.js";
import { attachUserSubmissions } from "../utils/attachUserSubmissions.utils.js";

export const createLevel = async (req, res, next) => {
  try {
    const { tutorialId } = req.params;
    const userId = req.userId;

    // Create level with tutorial reference
    const level = await Level.create({ tutorial: tutorialId });

    // Update tutorial: add level to levels array and user to authors array
    const tutorial = await Tutorial.findByIdAndUpdate(
      tutorialId,
      {
        $addToSet: {
          levels: level._id,
          authors: userId,
        },
      },
      { returnDocument: "after" }
    ).populate("tutorialType")
      .populate({
        path: "levels",
        select: "name"
      })
      .populate("fileTypes");

    if (!tutorial) {
      return res.status(404).json({ success: false, message: "Tutorial not found" });
    }

    res.status(201).json({
      success: true,
      tutorial: tutorial.toObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const getLevel = async (req, res, next) => {
  try {
    const { levelId } = req.params;
    const userId = req.userId;

    const level = await Level.findById(levelId)
      .populate({
        path: "tutorial",
        select: "visibility"
      })
      .populate({
        path: "submissionRequirements",
        populate: {
          path: "fileType",
          model: "Tag"
        }
      })
      .populate("currentFileType");

    if (!level) {
      return res.status(404).json({ success: false, message: "Level does not exist" });
    }

    // If tutorial visibility is hidden, check user permissions
    if (level.tutorial && level.tutorial.visibility === "hidden") {
      if (!userId) {
        return res.status(404).json({ success: false, message: "Level not found" });
      }

      const user = await User.findById(userId);

      if (!user || !["moderator", "admin"].includes(user.role)) {
        return res.status(404).json({ success: false, message: "Level not found" });
      }
    }

    // Attach user's own submission to each submission requirement
    const levelWithSubmissions = await attachUserSubmissions(level.toObject(), userId);

    // Add cumulativeMaxPoints
    await addCumulativeMaxPoints(levelWithSubmissions);

    // Fetch user's LevelProgress to get earnedPoints and completed
    if (userId) {
      const levelProgress = await LevelProgress.findOne({ user: userId, level: levelId }).select("earnedPoints completed");
      if (levelProgress) {
        levelWithSubmissions.earnedPoints = levelProgress.earnedPoints;
        levelWithSubmissions.completed = levelProgress.completed;
      } else {
        levelWithSubmissions.earnedPoints = 0;
        levelWithSubmissions.completed = false;
      }
    } else {
      levelWithSubmissions.earnedPoints = 0;
      levelWithSubmissions.completed = false;
    }

    res.status(200).json({
      success: true,
      level: levelWithSubmissions
    });
  } catch (err) {
    next(err);
  }
};

// PUT /levels/:levelId - Pure update (no file handling)
// Accepts full level object or partial updates
export const updateLevel = async (req, res, next) => {
  try {
    const { levelId } = req.params;
    const userId = req.userId;
    const updateData = req.body;

    // If content array is provided, use it directly (frontend sends full level with updated content)
    const { name, currentFileType, submissionRequirements, content } = updateData;

    const level = await Level.findByIdAndUpdate(
      levelId,
      {
        ...(name !== undefined && { name }),
        ...(currentFileType !== undefined && { currentFileType }),
        ...(submissionRequirements !== undefined && { submissionRequirements }),
        ...(content !== undefined && { content }),
      },
      { returnDocument: "after", runValidators: true }
    )
      .populate({
        path: "tutorial",
        select: "visibility"
      })
      .populate({
        path: "submissionRequirements",
        populate: {
          path: "fileType",
          model: "Tag"
        }
      })
      .populate("currentFileType");

    if (!level) {
      return res.status(404).json({ success: false, message: "Level does not exist" });
    }

    const levelObj = await attachUserSubmissions(level.toObject(), userId);
    await addCumulativeMaxPoints(levelObj);

    // Fetch user's LevelProgress to get earnedPoints and completed
    if (userId) {
      const levelProgress = await LevelProgress.findOne({ user: userId, level: levelId }).select("earnedPoints completed");
      if (levelProgress) {
        levelObj.earnedPoints = levelProgress.earnedPoints;
        levelObj.completed = levelProgress.completed;
      } else {
        levelObj.earnedPoints = 0;
        levelObj.completed = false;
      }
    } else {
      levelObj.earnedPoints = 0;
      levelObj.completed = false;
    }

    res.status(200).json({
      success: true,
      level: levelObj
    });
  } catch (err) {
    next(err);
  }
};

// POST /levels/:levelId/content - Resolve upload configs
const resolveContentUploadConfigs = async (req, res, next) => {
  try {
    const { levelId } = req.params;

    const level = await Level.findById(levelId);
    if (!level) {
      return res.status(404).json({ success: false, message: "Level does not exist" });
    }

    // Get the fileType from QUERY PARAM
    const fileTypeId = req.query?.fileType;
    if (!fileTypeId) {
      return res.status(400).json({ success: false, message: "fileType query param is required" });
    }

    const fileType = await Tag.findById(fileTypeId);
    if (!fileType) {
      return res.status(404).json({ success: false, message: "FileType not found" });
    }

    // Skip if youtubeUrl
    if (fileType.systemName === "youtubeUrl") {
      return res.status(400).json({ success: false, message: "Cannot upload file for YouTube URL type" });
    }

    // Determine cloudinary resource type based on fileType
    let cloudinaryResourceType = "raw";
    if (fileType.systemName === "image") {
      cloudinaryResourceType = "image";
    } else if (fileType.systemName === "video") {
      cloudinaryResourceType = "video";
    }

    // Create multer config for the content field
    req.multerUploadConfigs = [{
      fieldName: "content",
      cloudinaryResourceType,
      resolveFileType: () => fileType,
      required: true,
    }];

    next();
  } catch (err) {
    next(err);
  }
};

const applyContentUpload = async (req, res, next) => {
  try {
    const { levelId } = req.params;
    const fileTypeId = req.query?.fileType;
    const userId = req.userId;

    const currentLevel = await Level.findById(levelId);
    if (!currentLevel) {
      return res.status(404).json({ success: false, message: "Level does not exist" });
    }

    // If file was uploaded, add/replace in content array
    if (req.uploadedFiles?.content) {
      const uploadedFile = req.uploadedFiles.content;
      const existingContent = currentLevel.content || [];

      // Check if content already has an object with the same fileType
      const existingIndex = existingContent.findIndex(
        (c) => c.fileType && c.fileType.toString() === fileTypeId
      );

      const newContentItem = {
        url: uploadedFile.url,
        publicId: uploadedFile.publicId,
        format: uploadedFile.format,
        fileType: fileTypeId,
      };

      let updateContent;
      if (existingIndex !== -1) {
        // Replace existing item with same fileType
        updateContent = [...existingContent];
        updateContent[existingIndex] = newContentItem;
      } else {
        // Add new content item
        updateContent = [...existingContent, newContentItem];
      }

      const level = await Level.findByIdAndUpdate(
        levelId,
        { content: updateContent },
        { returnDocument: "after", runValidators: true }
      )
        .populate({
          path: "tutorial",
          select: "visibility"
        })
        .populate({
        path: "submissionRequirements",
        populate: {
          path: "fileType",
          model: "Tag"
        }
      })
        .populate("currentFileType");

      if (!level) {
        return res.status(404).json({ success: false, message: "Level does not exist" });
      }

      const levelObj = await attachUserSubmissions(level.toObject(), userId);
      await addCumulativeMaxPoints(levelObj);

      // Fetch user's LevelProgress to get earnedPoints and completed
      if (userId) {
        const levelProgress = await LevelProgress.findOne({ user: userId, level: levelId }).select("earnedPoints completed");
        if (levelProgress) {
          levelObj.earnedPoints = levelProgress.earnedPoints;
          levelObj.completed = levelProgress.completed;
        } else {
          levelObj.earnedPoints = 0;
          levelObj.completed = false;
        }
      } else {
        levelObj.earnedPoints = 0;
        levelObj.completed = false;
      }

      res.status(200).json({
        success: true,
        level: levelObj
      });
    } else {
      return res.status(400).json({ success: false, message: "File upload failed" });
    }
  } catch (err) {
    next(err);
  }
};

export { resolveContentUploadConfigs, applyContentUpload };
export const uploadLevelContent = [resolveContentUploadConfigs, applyContentUpload];