import LevelSubmission from "../models/levelSubmission.model.js";

// Attach the requesting user's LevelSubmission (if any) to each submission requirement
export const attachUserSubmissions = async (levelObj, userId) => {
  const srIds = (levelObj.submissionRequirements || []).map(sr => sr._id);

  let submissionMap = {};
  if (userId && srIds.length > 0) {
    const submissions = await LevelSubmission.find({
      user: userId,
      submissionRequirement: { $in: srIds },
    }).populate("levelStatus");

    submissionMap = Object.fromEntries(
      submissions.map(ls => [ls.submissionRequirement.toString(), ls])
    );
  }

  levelObj.submissionRequirements = (levelObj.submissionRequirements || []).map(sr => ({
    ...sr,
    submission: submissionMap[sr._id.toString()] || null
  }));

  return levelObj;
};
