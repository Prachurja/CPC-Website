import LevelStatus from '../models/levelStatus.model.js'

const PENDING_DEFAULTS = {
    displayName: 'Pending',
    points: 10,
    color: '#ffae00'
}

const levelStatusSeed = async () => {
    const existing = await LevelStatus.findOne({ name: 'pending' })

    if (existing) {
        await LevelStatus.findByIdAndUpdate(existing._id, PENDING_DEFAULTS)
    } else {
        await LevelStatus.create({
            name: 'pending',
            ...PENDING_DEFAULTS
        })
    }
}

export default levelStatusSeed