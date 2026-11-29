import mongoose from "mongoose";
import "../models/index.js";
import dotenv from "dotenv";

const Tutorial = mongoose.model("Tutorial");

dotenv.config();

// Derive dotted extension from the Cloudinary URL (thumbnails have no stored format)
const deriveExtension = (url) => {
  if (!url) return null;
  try {
    const match = new URL(url).pathname.match(/\.([A-Za-z0-9]+)$/);
    return match ? `.${match[1].toLowerCase()}` : null;
  } catch {
    return null;
  }
};

async function runMigration() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    console.log("\n--- Backfilling Tutorial.thumbnail.fileName ---");

    const tutorials = await Tutorial.find({
      $or: [
        { "thumbnail.fileName": { $exists: false } },
        { "thumbnail.fileName": "" },
        { "thumbnail.fileName": null },
      ],
      "thumbnail.url": { $ne: null },
    });
    console.log(`Found ${tutorials.length} tutorials missing thumbnail.fileName`);

    let updatedCount = 0;
    let skippedCount = 0;
    for (const tutorial of tutorials) {
      const extension = deriveExtension(tutorial.thumbnail?.url);

      if (!extension) {
        skippedCount++;
        console.log(`  Skipped Tutorial ${tutorial._id}: no URL extension found`);
        continue;
      }

      const fileName = `Old${extension}`;
      await Tutorial.findByIdAndUpdate(tutorial._id, {
        "thumbnail.fileName": fileName,
      });
      updatedCount++;
      console.log(`  Updated Tutorial ${tutorial._id}: fileName = ${fileName}`);
    }

    console.log(`Updated ${updatedCount} Tutorial records`);
    console.log(`Skipped ${skippedCount} Tutorial records`);

    // Backfill thumbnail.format from the Cloudinary URL extension
    console.log("\n--- Backfilling Tutorial.thumbnail.format ---");

    const tutorialsMissingFormat = await Tutorial.find({
      $or: [
        { "thumbnail.format": { $exists: false } },
        { "thumbnail.format": "" },
        { "thumbnail.format": null },
      ],
      "thumbnail.url": { $ne: null },
    });
    console.log(`Found ${tutorialsMissingFormat.length} tutorials missing thumbnail.format`);

    let formatUpdatedCount = 0;
    let formatSkippedCount = 0;
    for (const tutorial of tutorialsMissingFormat) {
      const extension = deriveExtension(tutorial.thumbnail?.url);

      if (!extension) {
        formatSkippedCount++;
        console.log(`  Skipped Tutorial ${tutorial._id}: no URL extension found`);
        continue;
      }

      await Tutorial.findByIdAndUpdate(tutorial._id, {
        "thumbnail.format": extension,
      });
      formatUpdatedCount++;
      console.log(`  Updated Tutorial ${tutorial._id}: format = ${extension}`);
    }

    console.log(`Updated ${formatUpdatedCount} Tutorial records`);
    console.log(`Skipped ${formatSkippedCount} Tutorial records`);

    console.log("\n--- Migration complete ---");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

runMigration();
