import Level from "../models/level.model.js";
import SubmissionRequirement from "../models/submissionRequirement.model.js";
import LevelSubmission from "../models/levelSubmission.model.js";
import LevelProgress from "../models/levelProgress.model.js";
import LevelStatus from "../models/levelStatus.model.js";
import Tag from "../models/tag.model.js";import Tutorial from "../models/tutorial.model.js";
import TutorialProgress from "../models/tutorialProgress.model.js";
import User from "../models/user.model.js";
import { addCumulativeMaxPoints } from "../utils/addCumulativeMaxPoints.utils.js";
import { attachUserSubmissions } from "../utils/attachUserSubmissions.utils.js";

// Helper to format level numbers for error message
const formatLevelNumbers = (numbers) => {
  if (numbers.length === 1) return `Level ${numbers[0]}`;
  if (numbers.length === 2) return `Levels ${numbers[0]} and ${numbers[1]}`;
  return `Levels ${numbers.slice(0, -1).join(", ")}, and ${numbers[numbers.length - 1]}`;
};

// Helper to recalculate LevelProgress.earnedPoints for a user and level
const recalculateLevelProgressEarnedPoints = async (userId, levelId) => {
  const level = await Level.findById(levelId).select("submissionRequirements");
  if (!level) return;

  const srIds = level.submissionRequirements || [];
  const submissions = await LevelSubmission.find({
    user: userId,
    submissionRequirement: { $in: srIds },
  }).populate("levelStatus");

  let totalPoints = 0;
  for (const sub of submissions) {
    if (sub.levelStatus && sub.levelStatus.points) {
      totalPoints += sub.levelStatus.points;
    }
  }

  await LevelProgress.findOneAndUpdate(
    { user: userId, level: levelId },
    { earnedPoints: totalPoints },
    { upsert: true }
  );
};

// Helper to recalculate TutorialProgress.earnedPoints for a user and tutorial
const recalculateTutorialProgressEarnedPoints = async (userId, tutorialId) => {
  const tutorial = await Tutorial.findById(tutorialId).select("levels");
  if (!tutorial || !tutorial.levels?.length) return;

  const levelIds = tutorial.levels;
  const levelProgresses = await LevelProgress.find({
    user: userId,
    level: { $in: levelIds },
  });

  const totalEarnedPoints = levelProgresses.reduce(
    (sum, lp) => sum + (lp.earnedPoints || 0),
    0
  );

  await TutorialProgress.findOneAndUpdate(
    { user: userId, tutorial: tutorialId },
    { earnedPoints: totalEarnedPoints },
    { upsert: true }
  );
};

// Helper to recalculate User.totalPoints from all TutorialProgress
const recalculateUserTotalPoints = async (userId) => {
  const tutorialProgresses = await TutorialProgress.find({ user: userId });
  const totalPoints = tutorialProgresses.reduce(
    (sum, tp) => sum + (tp.earnedPoints || 0),
    0
  );

  await User.findByIdAndUpdate(userId, { totalPoints });
};

// Helper to check prerequisite levels
const checkPrerequisites = async (userId, currentLevel, tutorial) => {
  if (!tutorial || !tutorial.levels || !tutorial.levels.length) {
    return { allowed: false, message: "Tutorial has no levels configured" };
  }

  // Find current level index in tutorial
  const levelIndex = tutorial.levels.findIndex(l => l._id.toString() === currentLevel._id.toString());
  if (levelIndex === -1) {
    return { allowed: false, message: "Level not found in tutorial" };
  }

  // First level (index 0) has no prerequisites
  if (levelIndex === 0) {
    return { allowed: true };
  }

  // Check all previous levels
  const previousLevelIds = tutorial.levels.slice(0, levelIndex).map(l => l._id);
  const progressRecords = await LevelProgress.find({
    user: userId,
    level: { $in: previousLevelIds }
  }).select("level completed");

  const completedLevels = new Set(
    progressRecords
      .filter(p => p.completed === true)
      .map(p => p.level.toString())
  );

  const incompleteLevels = [];
  for (let i = 0; i < levelIndex; i++) {
    const levelId = tutorial.levels[i]._id.toString();
    if (!completedLevels.has(levelId)) {
      incompleteLevels.push(i + 1); // 1-indexed for display
    }
  }

  if (incompleteLevels.length > 0) {
    const formatted = formatLevelNumbers(incompleteLevels);
    const currentLevelNum = levelIndex + 1;
    return {
      allowed: false,
      message: `${formatted} need${incompleteLevels.length === 1 ? "s" : ""} to be completed before attempting Level ${currentLevelNum}`
    };
  }

  return { allowed: true };
};

// POST /level-submissions?submissionRequirement=... - Resolve upload config
export const resolveSubmissionUploadConfig = async (req, res, next) => {
  try {
    const submissionRequirementId = req.query?.submissionRequirement;
    if (!submissionRequirementId) {
      return res.status(400).json({ success: false, message: "submissionRequirement query param is required" });
    }

    const sr = await SubmissionRequirement.findById(submissionRequirementId).populate("fileType");
    if (!sr) {
      return res.status(404).json({ success: false, message: "Submission requirement not found" });
    }

    const fileType = sr.fileType;
    if (!fileType) {
      return res.status(400).json({ success: false, message: "Submission requirement has no fileType configured" });
    }

    // Get the level this submission requirement belongs to
    const level = await Level.findOne({ submissionRequirements: submissionRequirementId }).populate({
      path: "tutorial",
      populate: {
        path: "levels",
        select: "_id"
      }
    });

    if (!level) {
      return res.status(404).json({ success: false, message: "Level not found for this submission requirement" });
    }

    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    // Check prerequisite levels
    const prereqCheck = await checkPrerequisites(userId, level, level.tutorial);
    if (!prereqCheck.allowed) {
      return res.status(403).json({ success: false, message: prereqCheck.message });
    }

    // Determine cloudinary resource type based on fileType
    let cloudinaryResourceType = "raw";
    if (fileType.systemName === "image") {
      cloudinaryResourceType = "image";
    } else if (fileType.systemName === "video") {
      cloudinaryResourceType = "video";
    }

    // Get allowed formats from fileType
    const allowedFormats = fileType.formats || [];

    // Create multer config for the submission field
    req.multerUploadConfigs = [{
      fieldName: "submission",
      cloudinaryResourceType,
      resolveFileType: () => fileType,
      required: true,
      formats: allowedFormats, // Pass formats for validation in handleMulterUpload
    }];

    next();
  } catch (err) {
    next(err);
  }
};

// Apply the upload and create LevelSubmission
export const applySubmissionUpload = async (req, res, next) => {
  try {
    const submissionRequirementId = req.query?.submissionRequirement;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const sr = await SubmissionRequirement.findById(submissionRequirementId).populate("fileType");
    if (!sr) {
      return res.status(404).json({ success: false, message: "Submission requirement not found" });
    }

    // Check if file was uploaded
    if (!req.uploadedFiles?.submission) {
      return res.status(400).json({ success: false, message: "File upload failed" });
    }

    const uploadedFile = req.uploadedFiles.submission;

    // Ensure pending LevelStatus exists for upsert
    const pendingStatus = await LevelStatus.findOne({ systemName: "pending" });
    if (!pendingStatus) {
      return res.status(500).json({ success: false, message: "Pending LevelStatus not found" });
    }

    // Detect whether this upload replaces an existing graded submission
    const existingSubmission = await LevelSubmission.findOne({
      submissionRequirement: submissionRequirementId,
      user: userId,
    }).populate("levelStatus");

    // Create or update LevelSubmission — a re-upload always resets status to pending
    // (the earned-points recalcs below withdraw whatever the old status had granted)
    const levelSubmission = await LevelSubmission.findOneAndUpdate(
      { submissionRequirement: submissionRequirementId, user: userId },
      {
        $set: {
          attachment: {
            url: uploadedFile.url,
            publicId: uploadedFile.publicId,
            format: uploadedFile.format,
            fileName: uploadedFile.fileName,
          },
          levelStatus: pendingStatus._id,
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).populate("levelStatus");

    // Points messages — replacement shows the withdrawal then the fresh grant
    let pointsMessage;
    if (existingSubmission) {
      pointsMessage = [
        `-${existingSubmission.levelStatus?.points ?? 0} Points`,
        `+${pendingStatus.points} Points`,
      ];
    } else {
      pointsMessage = `+${pendingStatus.points} Points`;
    }

    // Get the level this submission requirement belongs to
    const level = await Level.findOne({ submissionRequirements: submissionRequirementId });
    if (!level) {
      return res.status(404).json({ success: false, message: "Level not found for this submission requirement" });
    }

    // Check if all submission requirements for this level have submissions with attachments
    const allSRIds = level.submissionRequirements || [];
    const userSubmissions = await LevelSubmission.find({
      submissionRequirement: { $in: allSRIds },
      user: userId,
    });

    const allHaveAttachments = allSRIds.length > 0 &&
      allSRIds.every(srId =>
        userSubmissions.some(ls => ls.submissionRequirement.toString() === srId.toString() && ls.attachment?.url)
      );

    // Update LevelProgress
    if (allHaveAttachments) {
      await LevelProgress.findOneAndUpdate(
        { user: userId, level: level._id },
        { completed: true },
        { upsert: true, returnDocument: "after" }
      );
    }

    // Recalculate earned points for LevelProgress
    await recalculateLevelProgressEarnedPoints(userId, level._id);

    // Recalculate earned points for TutorialProgress
    if (level.tutorial) {
      await recalculateTutorialProgressEarnedPoints(userId, level.tutorial);
    }

    // Recalculate User.totalPoints
    await recalculateUserTotalPoints(userId);

    // Fetch updated level with earnedPoints and completed
    const updatedLevel = await Level.findById(level._id)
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

    const levelObj = updatedLevel.toObject();
    await addCumulativeMaxPoints(levelObj);
    await attachUserSubmissions(levelObj, userId);

    // Add earnedPoints and completed from LevelProgress
    const levelProgress = await LevelProgress.findOne({ user: userId, level: level._id }).select("earnedPoints completed");
    if (levelProgress) {
      levelObj.earnedPoints = levelProgress.earnedPoints;
      levelObj.completed = levelProgress.completed;
    } else {
      levelObj.earnedPoints = 0;
      levelObj.completed = false;
    }

    res.status(200).json({
      success: true,
      message: pointsMessage,
      levelSubmission: levelSubmission.toObject(),
      allRequirementsSubmitted: allHaveAttachments,
      level: levelObj,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /level-submissions/:submissionRequirementId - Withdraw the user's own submission
export const deleteLevelSubmission = async (req, res, next) => {
  try {
    const { submissionRequirementId } = req.params;
    const userId = req.userId;

    // Ownership enforced by scoping the lookup to the requesting user
    const levelSubmission = await LevelSubmission.findOneAndDelete({
      submissionRequirement: submissionRequirementId,
      user: userId,
    }).populate("levelStatus");

    if (!levelSubmission) {
      return res.status(404).json({ success: false, message: "Submission not found" });
    }

    const pointsMessage = `-${levelSubmission.levelStatus?.points ?? 0} Points`;

    // NOTE: Cloudinary asset intentionally left in place (no hard-delete yet).
    // Log the reference so it can be swept up in the future cleanup pass.
    if (levelSubmission.attachment?.publicId) {
      console.log(`[deleteLevelSubmission] Orphaned Cloudinary asset — publicId: ${levelSubmission.attachment.publicId}, url: ${levelSubmission.attachment.url}`);
    }

    // Get the level to recompute progress
    const level = await Level.findOne({ submissionRequirements: submissionRequirementId });
    if (!level) {
      return res.status(404).json({ success: false, message: "Level not found for this submission requirement" });
    }

    // Recompute completed — no longer all requirements have attachments
    const allSRIds = level.submissionRequirements || [];
    const remainingSubmissions = await LevelSubmission.find({
      submissionRequirement: { $in: allSRIds },
      user: userId,
    });

    const allHaveAttachments = allSRIds.length > 0 &&
      allSRIds.every(srId =>
        remainingSubmissions.some(ls => ls.submissionRequirement.toString() === srId.toString() && ls.attachment?.url)
      );

    if (!allHaveAttachments) {
      await LevelProgress.findOneAndUpdate(
        { user: userId, level: level._id },
        { completed: false },
        { upsert: true }
      );
    }

    // Recalculate earned points cascade — withdraws the old status's points
    await recalculateLevelProgressEarnedPoints(userId, level._id);

    if (level.tutorial) {
      await recalculateTutorialProgressEarnedPoints(userId, level.tutorial);
    }

    await recalculateUserTotalPoints(userId);

    // Return refreshed level with submissions attached
    const updatedLevel = await Level.findById(level._id)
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

    const levelObj = updatedLevel.toObject();
    await addCumulativeMaxPoints(levelObj);
    await attachUserSubmissions(levelObj, userId);

    // Add earnedPoints and completed from LevelProgress
    const levelProgress = await LevelProgress.findOne({ user: userId, level: level._id }).select("earnedPoints completed");
    if (levelProgress) {
      levelObj.earnedPoints = levelProgress.earnedPoints;
      levelObj.completed = levelProgress.completed;
    } else {
      levelObj.earnedPoints = 0;
      levelObj.completed = false;
    }

    res.status(200).json({
      success: true,
      message: pointsMessage,
      deletedLevelSubmissionId: levelSubmission._id,
      level: levelObj,
    });
  } catch (err) {
    next(err);
  }
};