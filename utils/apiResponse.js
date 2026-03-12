module.exports.sendSuccess = (res, data, statusCode = 200) => {
    res.status(statusCode).json({
        status: 'success',
        data,
    });
};

module.exports.sendError = (res, message, statusCode = 500, errors = null) => {
    const response = {
        status: 'error',
        message,
    };
    if (errors) response.errors = errors;
    res.status(statusCode).json(response);
};

module.exports.sendPaginated = (res, data, page, limit, total) => {
    res.status(200).json({
        status: 'success',
        data,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    });
};
