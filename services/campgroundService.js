const Campground = require('../models/campground');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const { cloudinary } = require('../cloudinary');

const mapBoxToken = process.env.MAPBOX_TOKEN;
const geocoder = mbxGeocoding({ accessToken: mapBoxToken });

module.exports.findAll = async ({ page = 1, limit = 20 } = {}) => {
    const skip = (page - 1) * limit;
    const [campgrounds, total] = await Promise.all([
        Campground.find({}).skip(skip).limit(limit),
        Campground.countDocuments(),
    ]);
    return { campgrounds, total, page, limit };
};

module.exports.findById = async (id) => {
    const campground = await Campground.findById(id)
        .populate({
            path: 'reviews',
            populate: { path: 'author' },
        })
        .populate('author');
    return campground;
};

module.exports.create = async ({ campgroundData, files, userId }) => {
    const geoData = await geocoder
        .forwardGeocode({ query: campgroundData.location, limit: 1 })
        .send();

    if (!geoData.body.features.length) {
        return { error: 'Could not find that location.' };
    }

    const campground = new Campground(campgroundData);
    campground.geometry = geoData.body.features[0].geometry;
    campground.images = files.map((f) => ({ url: f.path, filename: f.filename }));
    campground.author = userId;
    await campground.save();
    return { campground };
};

module.exports.update = async ({ id, campgroundData, files, deleteImages }) => {
    const campground = await Campground.findByIdAndUpdate(id, { ...campgroundData });
    if (!campground) return null;

    const imgs = files.map((f) => ({ url: f.path, filename: f.filename }));
    campground.images.push(...imgs);
    await campground.save();

    if (deleteImages && deleteImages.length) {
        const ownedFilenames = campground.images.map((img) => img.filename);
        const safeToDelete = deleteImages.filter((f) => ownedFilenames.includes(f));
        for (const filename of safeToDelete) {
            await cloudinary.uploader.destroy(filename);
        }
        await campground.updateOne({
            $pull: { images: { filename: { $in: safeToDelete } } },
        });
    }

    return campground;
};

module.exports.remove = async (id) => {
    return Campground.findByIdAndDelete(id);
};
