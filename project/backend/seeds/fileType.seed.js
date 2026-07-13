import FileType from "../models/fileType.model.js";
import { INITIAL_FILETYPES } from "../constants/fileType.constant.js";

async function fileTypeSeed() {
  for (const fileType of INITIAL_FILETYPES) {
    const existing = await FileType.findOne({ displayName: fileType.displayName });

    if (existing) {
      await FileType.findByIdAndUpdate(existing._id, { formats: fileType.formats }, {runValidators: true, returnDocument: "after"});
    } else {
      await FileType.create(fileType);
    }
  }
}

export default fileTypeSeed;