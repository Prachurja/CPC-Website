import mongoose from 'mongoose'

const levelStatusSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name cannot be empty or just contain spaces"],
        trim: true,
        minLength: [1, "Name cannot be empty or just contain spaces"],
        unique: [true, "A levelStatus already exists with this name"]
    },
    displayName: {
        type: String
    },
    points: {
        type: Number,
        required: [true, "Points has to be provided"],
        validate: {
            validator: Number.isInteger,
            message: "Points has to be an integer"
        }
    },
    color: {
        type: String,
        required: [true, "Color has to be provided"],
        match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Color has to be in the hex format"]
    }
})

const LevelStatus = mongoose.model('LevelStatus', levelStatusSchema)

export default LevelStatus