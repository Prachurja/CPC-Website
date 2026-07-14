import Tag from "../models/tag.model.js";
import TutorialType from "../models/tutorialType.model.js";
import { INITIAL_TUTORIALTYPES } from "../constants/tutorialType.constant.js";

async function tutorialTypeSeed() {
  for (const tutorialType of INITIAL_TUTORIALTYPES) {
    const fileTypes = await Promise.all(
      tutorialType.fileTypes.map(async (fileTypeName) => {
        const fileType = await Tag.findOne({ systemName: fileTypeName, __t: "FileType" });

        if (!fileType) {
          throw new Error(`FileType "${fileTypeName}" not found.`);
        }

        return fileType._id;
      })
    );

    const existing = await TutorialType.findOne({
      displayName: tutorialType.displayName,
    });

    if (existing) {
      await TutorialType.findByIdAndUpdate(existing._id, {
        ...tutorialType,
        fileTypes
      },
      {returnDocument: "after", runValidators: true}
    );
    } else {
      await TutorialType.create({
        ...tutorialType,
        fileTypes,
      });
    }
  }
}

export default tutorialTypeSeed;