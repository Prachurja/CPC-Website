import LevelStatus from "../models/levelStatus.model.js";
import { INITIAL_LEVELSTATUSES } from "../constants/levelStatus.constant.js";

const levelStatusSeed = async () => {
  for (const levelStatus of INITIAL_LEVELSTATUSES) {
    const existing = await LevelStatus.findOne({
      displayName: levelStatus.displayName,
    });

    if (existing) {
      await LevelStatus.findByIdAndUpdate(existing._id, levelStatus, {returnDocument: "after", runValidators: true});
    } else {
      await LevelStatus.create(levelStatus);
    }
  }
};

export default levelStatusSeed;