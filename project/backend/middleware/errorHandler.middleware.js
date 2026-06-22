const errorHandler = (err, req, res, next) => {
    if (err.name === 'ValidationError') {
        const fields = Object.fromEntries(
            Object.entries(err.errors).map(([field, error]) => [field, error.message])
        );
        
        console.error('[Validation Gap]', fields);
        return res.status(400).json({ success: false, message: 'Validation failed', fields });
    }

    else {
        console.error(err)
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
};

export default errorHandler