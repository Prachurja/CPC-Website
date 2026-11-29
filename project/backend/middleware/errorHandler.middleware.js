const errorHandler = (err, req, res, next) => {
    // 1. Mongoose validation errors
    if (err.name === 'ValidationError' && !err.statusCode) {
        const messages = Object.values(err.errors).map(error => error.message);
        return res.status(400).json({ success: false, message: messages });
    }

    // 2. Resend-specific errors — normalize to 500 with friendly message
    const resendErrorNames = [
        'ValidationError',      // Resend also uses this name (but has statusCode)
        'AuthenticationError',
        'ForbiddenError',
        'RateLimitError',
        'QuotaExceededError',
        'InternalServerError',
    ];

    const isResendError = resendErrorNames.includes(err.name)
        || (err.statusCode && err.name === 'ValidationError');

    if (isResendError) {
        console.error('📧 Email Service Error:', {
            name: err.name,
            message: err.message,
            statusCode: err.statusCode,
            stack: err.stack,
            ...(err.errors && { validationErrors: err.errors }),
            ...(err.requestId && { requestId: err.requestId }),
        });

        return res.status(500).json({
            success: false,
            message: "Could not send verification email. Please try again later"
        });
    }

    // 3. Network/connection errors (Node.js error codes)
    const networkErrorCodes = ['ENOTFOUND', 'ECONNREFUSED', 'ETIMEDOUT', 'ENETUNREACH', 'EAI_AGAIN'];
    if (err.code && networkErrorCodes.includes(err.code)) {
        console.error('📧 Email Network Error:', {
            code: err.code,
            message: err.message,
            stack: err.stack,
            syscall: err.syscall,
            hostname: err.hostname,
        });

        return res.status(500).json({
            success: false,
            message: "Could not send verification email. Please try again later"
        });
    }

    // 4. Everything else — generic 500
    console.error('💥 Unhandled Error:', {
        name: err.name,
        message: err.message,
        stack: err.stack,
        ...(err.errors && { validationErrors: err.errors }),
    });

    return res.status(500).json({ success: false, message: "Internal Server Error" });
};

export default errorHandler