import Tutorial from "../models/tutorial.model.js";
import TutorialType from "../models/tutorialType.model.js";
import TutorialProgress from "../models/tutorialProgress.model.js";
import User from "../models/user.model.js";

export const createTutorial = async (req, res, next) => {
  try {
    const { name, description, tutorialType } = req.body;

    const fileTypes = req.body.fileTypes
      ? Array.isArray(req.body.fileTypes)
        ? req.body.fileTypes
        : [req.body.fileTypes]
      : [];

    const thumbnail = req.uploadedFiles?.thumbnail;

    // Persist the chosen file types onto the selected TutorialType
    if (tutorialType) {
      const tutorialTypeDoc = await TutorialType.findById(tutorialType);
      if (tutorialTypeDoc) {
        tutorialTypeDoc.fileTypes = fileTypes;
        await tutorialTypeDoc.save();
      }
    }

    const tutorial = await Tutorial.create({
      name,
      description,
      tutorialType,
      fileTypes,
      authors: [req.userId],
      ...(thumbnail ? { thumbnail } : {}),
    });

    const tutorialProgress = await TutorialProgress.create({
      user: req.userId,
      tutorial: tutorial._id,
      currentView: {
        at: new Date(),
        mode: "teacher",
      },
    });

    res.status(201).json({
      success: true,
      message: "Tutorial created successfully.",
      tutorialProgress,
    });
  } catch (err) {
    next(err);
  }
};

export const getTutorials = async (req, res, next) => {
  try {
    const projection = {
      name: 1,
      description: 1,
      thumbnail: 1,
      tutorialType: 1,
      authors: 1,
      visibility: 1,
      classDate: 1,
    };

    let tutorials;

    if (req.userId) {
      const user = await User.findById(req.userId);
      const isElevated = user && (user.role === "moderator" || user.role === "admin");

      tutorials = await Tutorial.find(
        isElevated
          ? { visibility: { $in: ["public", "hidden"] } }
          : { visibility: "public" },
        projection
      );
    } else {
      tutorials = await Tutorial.find({ visibility: "public" }, projection);
    }

    res.status(200).json({
      success: true,
      tutorials,
    });
  } catch (err) {
    next(err);
  }
};
