import User from "../models/user.model.js"
import Tutorial from "../models/tutorial.model.js"
import TutorialProgress from "../models/tutorialProgress.model.js"

// "teacher" is a viewing mode, not a role — map it to the elevated roles
const ROLE_FILTERS = {
    student: ["student"],
    teacher: ["moderator", "admin"],
}

export const getUsersMembership = async (req, res, next) => {
    try {
        const users = await User.find({})
        return res.send({success: true, users})
    }

    catch(err) {
        next(err)
    }
}

export const updateUsersMembership = async (req, res, next) => {
    try {
        const users = await req.body.users

        for (const user of users) {
            await User.findByIdAndUpdate(user._id, 
                {
                    role: user.role, 
                    "verification.hackerrank": user.verification.hackerrank,
                    "verification.account": user.verification.account
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )
        }

        return res.send({success: true, message: "All users updated successfully"})
    }
    
    catch(err) {
        next(err)
    }
}

export const getClubLeaderboard = async (req, res, next) => {
    try {
        const maxRank = req.query.maxRank
            ? Number(req.query.maxRank)
            : Infinity;

        // Leaderboard audience — "student" by default, "teacher" = elevated roles
        const roleFilter = ROLE_FILTERS[req.query.role ?? "student"];
        if (!roleFilter) {
            return res.status(400).json({ success: false, message: "Role must be either 'student' or 'teacher'" });
        }

        let entries;

        if (req.query.tutorial) {
            // Tutorial-scoped leaderboard from TutorialProgress.earnedPoints.
            // Hidden tutorials are only visible to elevated users.
            const tutorial = await Tutorial.findById(req.query.tutorial).select("visibility maxPoints");
            if (!tutorial) {
                return res.status(404).json({ success: false, message: "Tutorial not found" });
            }

            let isElevated = false;
            if (req.userId) {
                const user = await User.findById(req.userId).select("role");
                isElevated = user && ["moderator", "admin"].includes(user.role);
            }

            if (tutorial.visibility === "hidden" && !isElevated) {
                return res.status(404).json({ success: false, message: "Tutorial not found" });
            }

            const progresses = await TutorialProgress.find({ tutorial: req.query.tutorial })
                .populate("user", "_id fullName profilePicture role")
                .sort({ earnedPoints: -1 });

            entries = progresses
                .filter(p => p.user && roleFilter.includes(p.user.role))
                .map(p => ({
                    _id: p.user._id,
                    earnedPoints: p.earnedPoints || 0,
                    totalPoints: tutorial.maxPoints || 0,
                    fullName: p.user.fullName,
                    profilePicture: p.user.profilePicture,
                }));
        } else {
            // Club-wide leaderboard from User.totalPoints
            const users = await User.find({ role: { $in: roleFilter } })
                .select("_id fullName profilePicture totalPoints")
                .sort({ totalPoints: -1 });

            entries = users.map(user => ({
                _id: user._id,
                earnedPoints: user.totalPoints || 0,
                totalPoints: user.totalPoints || 0,
                fullName: user.fullName,
                profilePicture: user.profilePicture,
            }));
        }

        const leaderboard = [];

        let currentRank = 0;
        let i = 0;

        while (i < entries.length) {
            currentRank++;

            if (currentRank > maxRank) {
                break;
            }

            const currentPoints = entries[i].earnedPoints;
            const tiedEntries = [];

            while (
                i < entries.length &&
                entries[i].earnedPoints === currentPoints
            ) {
                tiedEntries.push(entries[i]);
                i++;
            }

            // Fisher-Yates shuffle
            for (let j = tiedEntries.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [tiedEntries[j], tiedEntries[k]] = [tiedEntries[k], tiedEntries[j]];
            }

            for (const entry of tiedEntries) {
                leaderboard.push({
                    _id: entry._id,
                    rank: currentRank,
                    fullName: entry.fullName,
                    profilePicture: entry.profilePicture,
                    earnedPoints: entry.earnedPoints,
                    totalPoints: entry.totalPoints,
                });
            }
        }

        res.status(200).json({
            success: true,
            leaderboard,
        });
    } catch (err) {
        next(err);
    }
};