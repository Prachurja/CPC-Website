import Tutorial from "../models/tutorial.model.js";

// Helper to compute cumulativeMaxPoints and percentageCompleted for a level within its tutorial
export const addCumulativeMaxPoints = async (levelObj) => {
  if (!levelObj.tutorial) {
    throw new Error("Level has no tutorial reference");
  }
  const tutorialId = typeof levelObj.tutorial === "object" ? levelObj.tutorial._id : levelObj.tutorial;

  const tutorial = await Tutorial.findById(tutorialId).select("levels maxPoints").populate({
    path: "levels",
    select: "maxPoints"
  });

  if (!tutorial || !tutorial.levels?.length) {
    throw new Error("Tutorial not found or has no levels");
  }

  const levelIndex = tutorial.levels.findIndex(l => l._id.toString() === levelObj._id.toString());
  if (levelIndex === -1) {
    throw new Error("Level not found in tutorial's levels array");
  }

  let cumulative = 0;
  for (let i = 0; i <= levelIndex; i++) {
    cumulative += tutorial.levels[i].maxPoints || 0;
  }

  levelObj.cumulativeMaxPoints = cumulative;
  levelObj.percentageCompleted = tutorial.maxPoints > 0
    ? Math.round((cumulative / tutorial.maxPoints) * 100)
    : 0;

  return levelObj;
};