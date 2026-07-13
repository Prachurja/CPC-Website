import User from "../models/user.model.js"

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

        const users = await User.find({})
            .select("fullName profilePicture totalPoints")
            .sort({ totalPoints: -1 });

        const leaderboard = [];

        let currentRank = 0;
        let i = 0;

        while (i < users.length) {
            currentRank++;

            if (currentRank > maxRank) {
                break;
            }

            const currentPoints = users[i].totalPoints;
            const tiedUsers = [];

            while (
                i < users.length &&
                users[i].totalPoints === currentPoints
            ) {
                tiedUsers.push(users[i]);
                i++;
            }

            // Fisher-Yates shuffle
            for (let j = tiedUsers.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [tiedUsers[j], tiedUsers[k]] = [tiedUsers[k], tiedUsers[j]];
            }

            for (const user of tiedUsers) {
                leaderboard.push({
                    rank: currentRank,
                    fullName: user.fullName,
                    profilePicture: user.profilePicture,
                    totalPoints: user.totalPoints,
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