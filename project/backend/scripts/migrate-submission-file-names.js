import mongoose from "mongoose";
import "../models/index.js";
import dotenv from "dotenv";

const LevelSubmission = mongoose.model("LevelSubmission");

dotenv.config();

// Prefer the stored dotted format (e.g. ".png"); fall back to scraping the
// extension off the Cloudinary URL for legacy docs that never had format
const deriveFormat = (attachment) => {
  if (attachment?.format) return attachment.format;
  if (!attachment?.url) return null;
  try {
    const match = new URL(attachment.url).pathname.match(/\.([A-Za-z0-9]+)$/);
    return match ? `.${match[1].toLowerCase()}` : null;
  } catch {
    return null;
  }
};

async function runMigration() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    console.log("\n--- Migrating LevelSubmission attachment.fileName ---");

    const submissions = await LevelSubmission.find({
      "attachment.fileName": { $exists: false },
    });
    console.log(`Found ${submissions.length} LevelSubmission records missing fileName`);

    let updatedCount = 0;
    let skippedCount = 0;
    for (const sub of submissions) {
      const format = deriveFormat(sub.attachment);

      if (!format) {
        skippedCount++;
        console.log(`  Skipped LevelSubmission ${sub._id}: no attachment.format or URL extension found`);
        continue;
      }

      const fileName = `Old${format}`;
      await LevelSubmission.findByIdAndUpdate(sub._id, {
        "attachment.fileName": fileName,
      });
      updatedCount++;
      console.log(`  Updated LevelSubmission ${sub._id}: fileName = ${fileName}`);
    }

    console.log(`Updated ${updatedCount} LevelSubmission records`);
    console.log(`Skipped ${skippedCount} LevelSubmission records (no format)`);

    // Backfill attachment.format for legacy docs that never had it stored
    console.log("\n--- Backfilling LevelSubmission attachment.format ---");

    const submissionsMissingFormat = await LevelSubmission.find({
      $or: [
        { "attachment.format": { $exists: false } },
        { "attachment.format": "" },
        { "attachment.format": null },
      ],
    });
    console.log(`Found ${submissionsMissingFormat.length} LevelSubmission records missing format`);

    let formatUpdatedCount = 0;
    let formatSkippedCount = 0;
    for (const sub of submissionsMissingFormat) {
      const format = deriveFormat(sub.attachment);

      if (!format) {
        formatSkippedCount++;
        console.log(`  Skipped LevelSubmission ${sub._id}: no URL extension found`);
        continue;
      }

      await LevelSubmission.findByIdAndUpdate(sub._id, {
        "attachment.format": format,
      });
      formatUpdatedCount++;
      console.log(`  Updated LevelSubmission ${sub._id}: format = ${format}`);
    }

    console.log(`Updated ${formatUpdatedCount} LevelSubmission records`);
    console.log(`Skipped ${formatSkippedCount} LevelSubmission records`);

    console.log("\n--- Migration complete ---");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

runMigration();
