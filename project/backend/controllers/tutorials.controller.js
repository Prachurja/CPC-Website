import Tutorial from "../models/tutorial.model.js";
import TutorialType from "../models/tutorialType.model.js";
import TutorialProgress from "../models/tutorialProgress.model.js";
import User from "../models/user.model.js";

export const createTutorial = async (req, res, next) => {
  try {
    const { name, description, tutorialType, visibility = "hidden" } = req.body;

    if (!["public", "hidden"].includes(visibility)) {
      return res.status(400).json({ success: false, message: "Visibility must be either 'public' or 'hidden'" });
    }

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
      visibility,
      fileTypes,
      authors: [req.userId],
      ...(thumbnail
        ? {
            thumbnail: {
              url: thumbnail.url,
              publicId: thumbnail.publicId,
              mode: thumbnail.custom?.mode,
            },
          }
        : {}),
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
      message: "Tutorial created successfully!",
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
      ).populate("tutorialType");

      tutorials = await Promise.all(
        tutorials.map(async tutorial => {
          const progress = await TutorialProgress.findOne({
            tutorial: tutorial._id,
            user: req.userId,
          }).select("currentView");
          if (!progress) {
            console.log(`[getTutorials] No TutorialProgress found for user ${req.userId} and tutorial ${tutorial._id}, falling back to guest mode`);
          }
          return { ...tutorial.toObject(), currentView: progress?.currentView ?? { mode: "guest" } };
        })
      );
    } else {
      tutorials = await Tutorial.find({ visibility: "public" }, projection).populate("tutorialType");

      tutorials = tutorials.map(tutorial => ({
        ...tutorial.toObject(),
        currentView: { mode: "guest" },
      }));
    }

    res.status(200).json({
      success: true,
      tutorials,
    });
  } catch (err) {
    next(err);
  }
};

export const getTutorial = async (req, res, next) => {
  try {
    const { tutorialId } = req.params;

    const projection = {
      name: 1,
      description: 1,
      thumbnail: 1,
      tutorialType: 1,
      visibility: 1,
      classDate: 1,
      levels: 1,
      fileTypes: 1,
    };

    let query = { _id: tutorialId };

    if (req.userId) {
      const user = await User.findById(req.userId);
      const isElevated = user && (user.role === "moderator" || user.role === "admin");

      if (!isElevated) {
        query.visibility = "public";
      } else {
        query.visibility = { $in: ["public", "hidden"] };
      }
    } else {
      query.visibility = "public";
    }

    const tutorial = await Tutorial.findOne(query, projection)
    .populate("tutorialType")
    .populate({
      path: "levels",
      select: "name"
    })
    .populate("fileTypes");

    if (!tutorial) {
      return res.status(404).json({
        success: false,
        message: "Tutorial not found",
      });
    }

    res.status(200).json({
      success: true,
      tutorial: tutorial.toObject(),
    });
  } catch (err) {
    next(err);
  }
};

export const updateTutorialView = async (req, res, next) => {
  try {
    const tutorialProgress = await TutorialProgress.findOneAndUpdate({tutorial: req.params.tutorialId, user: req.userId}, {currentView: req.body.view}, {returnDocument: "after"})

    if (!tutorialProgress) {
      return res.status(404).json({ success: false, message: "Failed to update tutorial view. TutorialProgress was not found" })
    }

    else {
      return res.json({ success: true, message: "Tutorial view updated successfully"})
    }
  }

  catch (err) {
    next(err)
  }
}

// PUT /tutorials/:tutorialId - partial update of name/description/visibility, optional thumbnail replacement
export const updateTutorial = async (req, res, next) => {
  try {
    const { tutorialId } = req.params;
    const { name, description, visibility } = req.body;

    // Validate visibility against the schema enum
    if (visibility !== undefined && !["public", "hidden"].includes(visibility)) {
      return res.status(400).json({ success: false, message: "Visibility must be either 'public' or 'hidden'" });
    }

    const setUpdate = {};
    if (name !== undefined) setUpdate.name = name;
    if (description !== undefined) setUpdate.description = description;
    if (visibility !== undefined) setUpdate.visibility = visibility;

    // Optional thumbnail replacement — old asset is intentionally left in
    // Cloudinary (no hard-delete yet); log it for the future cleanup pass
    const thumbnail = req.uploadedFiles?.thumbnail;
    if (thumbnail) {
      const existing = await Tutorial.findById(tutorialId).select("thumbnail.publicId");
      if (existing?.thumbnail?.publicId) {
        console.log(`[updateTutorial] Orphaned thumbnail asset — publicId: ${existing.thumbnail.publicId}`);
      }
      setUpdate.thumbnail = {
        url: thumbnail.url,
        publicId: thumbnail.publicId,
        format: thumbnail.format ?? "",
        fileName: thumbnail.fileName ?? "",
        mode: thumbnail.custom?.mode ?? "dark",
      };
    }

    if (Object.keys(setUpdate).length === 0) {
      return res.status(400).json({ success: false, message: "No valid fields provided to update" });
    }

    const tutorial = await Tutorial.findByIdAndUpdate(
      tutorialId,
      { $set: setUpdate },
      { runValidators: true, returnDocument: "after" }
    )
      .populate("tutorialType")
      .populate({
        path: "levels",
        select: "name"
      })
      .populate("fileTypes");

    if (!tutorial) {
      return res.status(404).json({ success: false, message: "Tutorial not found" });
    }

    res.status(200).json({
      success: true,
      message: "Tutorial updated successfully",
      tutorial: tutorial.toObject(),
    });
  } catch (err) {
    next(err);
  }
};