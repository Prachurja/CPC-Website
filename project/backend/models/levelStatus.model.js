import mongoose from 'mongoose'
import Tag from './tag.model.js'

const levelStatusSchema = new mongoose.Schema({
    points: {
        type: Number,
        required: [true, "Points has to be provided"],
        validate: {
            validator: Number.isInteger,
            message: "Points has to be an integer"
        }
    }
})

const LevelStatus = Tag.discriminator('LevelStatus', levelStatusSchema)

export default LevelStatus