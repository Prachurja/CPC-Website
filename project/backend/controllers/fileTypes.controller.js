import FileType from "../models/fileType.model.js"

export const getFileTypes = async (req, res, next) => {
    try {
        const fileTypes = await FileType.find();
        res.status(200).json({success: true, fileTypes});
    } catch (error) {
        next(error);
    }
};

export const createFileType = async (req, res, next) => {
    try {
        const { displayName, description, formats } = req.body;

        const fileType = await FileType.create({
            displayName,
            description,
            formats,
        });

        res.status(201).json({success: true, fileType});
    } catch (error) {
        next(error);
    }
};

export const updateFileType = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { displayName, description, formats } = req.body;

        const fileType = await FileType.findByIdAndUpdate(
            id,
            {
                displayName,
                description,
                formats,
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        );

        res.status(200).json(fileType);
    } catch (error) {
        next(error);
    }
};