const Campground = require('../models/campground');
const Review = require('../models/review');

module.exports.create = async ({ campgroundId, reviewData, userId }) => {
    const campground = await Campground.findById(campgroundId);
    if (!campground) return { error: 'Campground not found' };

    const review = new Review(reviewData);
    review.author = userId;
    campground.reviews.push(review);
    await review.save();
    await campground.save();
    return { review, campground };
};

module.exports.remove = async ({ campgroundId, reviewId }) => {
    await Campground.findByIdAndUpdate(campgroundId, {
        $pull: { reviews: reviewId },
    });
    const review = await Review.findByIdAndDelete(reviewId);
    return review;
};
