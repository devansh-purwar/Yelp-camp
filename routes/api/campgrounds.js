const express = require('express');
const router = express.Router();
const campgroundService = require('../../services/campgroundService');
const { sendSuccess, sendError, sendPaginated } = require('../../utils/apiResponse');
const { isLoggedIn, isAuthor, validateCampground } = require('../../middleware');
const catchAsync = require('../../utils/catchAsync');
const multer = require('multer');
const { storage } = require('../../cloudinary');
const upload = multer({ storage });

router.get(
    '/',
    catchAsync(async (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const { campgrounds, total } = await campgroundService.findAll({ page, limit });
        sendPaginated(res, campgrounds, page, limit, total);
    })
);

router.get(
    '/:id',
    catchAsync(async (req, res) => {
        const campground = await campgroundService.findById(req.params.id);
        if (!campground) {
            return sendError(res, 'Campground not found', 404);
        }
        sendSuccess(res, campground);
    })
);

router.post(
    '/',
    isLoggedIn,
    upload.array('image'),
    validateCampground,
    catchAsync(async (req, res) => {
        const result = await campgroundService.create({
            campgroundData: req.body.campground,
            files: req.files,
            userId: req.user._id,
        });
        if (result.error) {
            return sendError(res, result.error, 400);
        }
        sendSuccess(res, result.campground, 201);
    })
);

router.put(
    '/:id',
    isLoggedIn,
    isAuthor,
    upload.array('image'),
    validateCampground,
    catchAsync(async (req, res) => {
        const campground = await campgroundService.update({
            id: req.params.id,
            campgroundData: req.body.campground,
            files: req.files,
            deleteImages: req.body.deleteImages,
        });
        if (!campground) {
            return sendError(res, 'Campground not found', 404);
        }
        sendSuccess(res, campground);
    })
);

router.delete(
    '/:id',
    isLoggedIn,
    isAuthor,
    catchAsync(async (req, res) => {
        await campgroundService.remove(req.params.id);
        sendSuccess(res, null);
    })
);

module.exports = router;
