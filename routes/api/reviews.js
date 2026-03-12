const express = require('express');
const router = express.Router({ mergeParams: true });
const reviewService = require('../../services/reviewService');
const { sendSuccess, sendError } = require('../../utils/apiResponse');
const { isLoggedIn, isReviewAuthor, validateReview } = require('../../middleware');
const catchAsync = require('../../utils/catchAsync');

router.post(
    '/',
    isLoggedIn,
    validateReview,
    catchAsync(async (req, res) => {
        const result = await reviewService.create({
            campgroundId: req.params.id,
            reviewData: req.body.review,
            userId: req.user._id,
        });
        if (result.error) {
            return sendError(res, result.error, 404);
        }
        sendSuccess(res, result.review, 201);
    })
);

router.delete(
    '/:reviewId',
    isLoggedIn,
    isReviewAuthor,
    catchAsync(async (req, res) => {
        await reviewService.remove({
            campgroundId: req.params.id,
            reviewId: req.params.reviewId,
        });
        sendSuccess(res, null);
    })
);

module.exports = router;
