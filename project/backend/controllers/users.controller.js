import User from "../models/user.model.js"

export const getUsersAdmin = async (req, res, next) => {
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
            await User.findByIdAndUpdate(user._id, {role: user.role, "verification.hackerrank": user.verification.hackerrank, "verification.account": user.verification.account})
        }

        return res.send({success: true, message: "All users updated successfully"})
    }
    
    catch(err) {
        next(err)
    }
}