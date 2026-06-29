import FileType from "../models/fileType.model.js";
import { INITIAL_FILETYPES } from "../constants/fileType.constant.js";

async function fileTypeSeed() {
  for (const fileType of INITIAL_FILETYPES) {
    const existing = await FileType.findOne({ name: fileType.name });

    if (existing) {
      await FileType.findByIdAndUpdate(existing._id, { formats: fileType.formats });
    } else {
      await FileType.create(fileType);
    }
  }
}

export default fileTypeSeed;