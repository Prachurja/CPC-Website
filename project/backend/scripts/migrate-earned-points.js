import mongoose from "mongoose";
import "../models/index.js";
import dotenv from "dotenv";

const LevelProgress = mongoose.model("LevelProgress");
const TutorialProgress = mongoose.model("TutorialProgress");
const LevelSubmission = mongoose.model("LevelSubmission");
const LevelStatus = mongoose.model("LevelStatus");
const Level = mongoose.model("Level");
const Tutorial = mongoose.model("Tutorial");

dotenv.config();

async function runMigration() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // 1. Migrate LevelProgress.earnedPoints
    console.log("\n--- Migrating LevelProgress.earnedPoints ---");

    const levelProgresses = await LevelProgress.find({});
    console.log(`Found ${levelProgresses.length} LevelProgress records`);

    let updatedCount = 0;
    for (const lp of levelProgresses) {
      // Find the level to get its submissionRequirements
      const level = await Level.findById(lp.level).select("submissionRequirements");
      if (!level) {
        console.log(`  Level ${lp.level} not found, skipping`);
        continue;
      }

      const srIds = level.submissionRequirements || [];
      const submissionsForLevel = await LevelSubmission.find({
        user: lp.user,
        submissionRequirement: { $in: srIds },
      }).populate("levelStatus");

      // Sum points from all submissions
      let totalPoints = 0;
      for (const sub of submissionsForLevel) {
        if (sub.levelStatus && sub.levelStatus.points) {
          totalPoints += sub.levelStatus.points;
        }
      }

      if (lp.earnedPoints !== totalPoints) {
        await LevelProgress.findByIdAndUpdate(lp._id, { earnedPoints: totalPoints });
        updatedCount++;
        console.log(`  Updated LevelProgress ${lp._id}: earnedPoints = ${totalPoints}`);
      }
    }
    console.log(`Updated ${updatedCount} LevelProgress records`);

    // 2. Migrate TutorialProgress.earnedPoints
    console.log("\n--- Migrating TutorialProgress.earnedPoints ---");

    const tutorialProgresses = await TutorialProgress.find({}).populate({
      path: "tutorial",
      populate: { path: "levels" },
    });
    console.log(`Found ${tutorialProgresses.length} TutorialProgress records`);

    updatedCount = 0;
    for (const tp of tutorialProgresses) {
      console.log(`  Processing TutorialProgress ${tp._id}, user: ${tp.user}, tutorial: ${tp.tutorial?._id}, tutorial.levels: ${tp.tutorial?.levels?.length}`);

      if (!tp.tutorial || !tp.tutorial.levels || tp.tutorial.levels.length === 0) {
        console.log(`  Tutorial ${tp.tutorial?._id} has no levels, skipping`);
        continue;
      }

      const levelIds = tp.tutorial.levels.map(l => l._id);

      // Find all LevelProgress for this user and these levels
      const levelProgressesForTutorial = await LevelProgress.find({
        user: tp.user,
        level: { $in: levelIds },
      });

      const totalEarnedPoints = levelProgressesForTutorial.reduce(
        (sum, lp) => sum + (lp.earnedPoints || 0),
        0
      );

      if (tp.earnedPoints !== totalEarnedPoints) {
        await TutorialProgress.findByIdAndUpdate(tp._id, { earnedPoints: totalEarnedPoints });
        updatedCount++;
        console.log(`  Updated TutorialProgress ${tp._id}: earnedPoints = ${totalEarnedPoints}`);
      }
    }
    console.log(`Updated ${updatedCount} TutorialProgress records`);

    console.log("\n--- Migration complete ---");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

runMigration();