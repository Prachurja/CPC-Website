import Level from "../models/level.model.js";
import SubmissionRequirement from "../models/submissionRequirement.model.js";
import Tutorial from "../models/tutorial.model.js";
import LevelStatus from "../models/levelStatus.model.js";
import LevelProgress from "../models/levelProgress.model.js";
import { addCumulativeMaxPoints } from "../utils/addCumulativeMaxPoints.utils.js";
import { attachUserSubmissions } from "../utils/attachUserSubmissions.utils.js";

export const createSubmissionRequirement = async (req, res, next) => {
  try {
    const { levelId } = req.params;

    // Find the level
    const level = await Level.findById(levelId).populate("tutorial");
    if (!level) {
      return res.status(404).json({ success: false, message: "Level not found" });
    }

    // Get the tutorial
    const tutorial = level.tutorial;
    if (!tutorial) {
      return res.status(404).json({ success: false, message: "Tutorial not found for this level" });
    }

    // Check if tutorial has fileTypes
    if (!tutorial.fileTypes || tutorial.fileTypes.length === 0) {
      return res.status(400).json({ success: false, message: "Tutorial has no file types configured" });
    }

    const fileType = tutorial.fileTypes[0];

    // Create the submission requirement
    const submissionRequirement = await SubmissionRequirement.create({
      fileType: fileType._id,
      // name and description are optional per schema
    });

    // Add the submission requirement to the level's submissionRequirements array
    level.submissionRequirements.push(submissionRequirement._id);

    // Fetch the accepted LevelStatus to get its points
    const acceptedStatus = await LevelStatus.findOne({ systemName: "accepted" });
    if (!acceptedStatus) {
      return res.status(500).json({ success: false, message: "Accepted LevelStatus not found" });
    }
    const acceptedPoints = acceptedStatus.points;

    // Update level's maxPoints
    const levelSrCount = level.submissionRequirements.length;
    level.maxPoints = levelSrCount * acceptedPoints;
    await level.save();

    // Recompute and update tutorial's maxPoints (sum of all levels' maxPoints)
    const levels = await Level.find({ tutorial: tutorial._id }).select("maxPoints");
    const newMaxPoints = levels.reduce((sum, lvl) => sum + (lvl.maxPoints || 0), 0);
    const updatedTutorial = await Tutorial.findByIdAndUpdate(
      tutorial._id,
      { maxPoints: newMaxPoints },
      { returnDocument: "after" }
    );

    // Fetch the updated level with populated submissionRequirements
    const updatedLevel = await Level.findById(levelId)
      .populate({
        path: "tutorial",
        select: "visibility maxPoints"
      })
      .populate({
        path: "submissionRequirements",
        populate: {
          path: "fileType",
          model: "Tag"
        }
      })
      .populate("currentFileType");

    // Also fetch the full tutorial with levels, fileTypes, authors for consistency
    const fullTutorial = await Tutorial.findById(tutorial._id)
      .populate("tutorialType")
      .populate({
        path: "levels",
        select: "name"
      })
      .populate("fileTypes")
      .populate("authors");

    const levelObj = await attachUserSubmissions(updatedLevel.toObject(), req.userId);
    await addCumulativeMaxPoints(levelObj);

    // Fetch user's LevelProgress to get earnedPoints and completed
    const userId = req.userId;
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

    // Return the level, created submission requirement, and updated tutorial
    res.status(201).json({
      success: true,
      level: levelObj,
      submissionRequirement: submissionRequirement.toObject(),
      tutorial: fullTutorial.toObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const updateSubmissionRequirement = async (req, res, next) => {
  try {
    const { submissionRequirementId } = req.params;
    const submissionRequirementData = req.body;

    const submissionRequirement = await SubmissionRequirement.findByIdAndUpdate(
      submissionRequirementId,
      submissionRequirementData,
      { returnDocument: "after", runValidators: true }
    );

    if (!submissionRequirement) {
      return res.status(404).json({ success: false, message: "Submission requirement not found" });
    }

    // Return the updated level with populated submissionRequirements
    const level = await Level.findOne({ submissionRequirements: submissionRequirementId })
      .populate({
        path: "tutorial",
        select: "visibility maxPoints"
      })
      .populate({
        path: "submissionRequirements",
        populate: {
          path: "fileType",
          model: "Tag"
        }
      })
      .populate("currentFileType");

    // Also fetch the full tutorial with levels, fileTypes, authors for consistency
    let fullTutorial = null;
    if (level.tutorial) {
      fullTutorial = await Tutorial.findById(level.tutorial._id || level.tutorial)
        .populate("tutorialType")
        .populate({
          path: "levels",
          select: "name"
        })
        .populate("fileTypes")
        .populate("authors");
    }

    const levelObj = await attachUserSubmissions(level.toObject(), req.userId);
    await addCumulativeMaxPoints(levelObj);

    // Fetch user's LevelProgress to get earnedPoints and completed
    const userId = req.userId;
    const levelId = level._id;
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
      level: levelObj,
      tutorial: fullTutorial ? fullTutorial.toObject() : null,
    });
  } catch (err) {
    next(err);
  }
};