const mongoose = require('mongoose');
const Campground = require('../models/campground');

const TEST_DB = process.env.DB_URL || 'mongodb://127.0.0.1:27017/yelp-camp-test';

beforeAll(async () => {
    await mongoose.connect(TEST_DB);
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
});

afterEach(async () => {
    await Campground.deleteMany({});
});

describe('Campground Model', () => {
    test('creates a campground with valid fields', async () => {
        const campground = new Campground({
            title: 'Test Camp',
            price: 25,
            description: 'A test campground',
            location: 'Test Location',
            geometry: { type: 'Point', coordinates: [77.0, 23.0] },
        });
        const saved = await campground.save();
        expect(saved._id).toBeDefined();
        expect(saved.title).toBe('Test Camp');
        expect(saved.price).toBe(25);
    });

    test('generates thumbnail virtual for images', async () => {
        const campground = new Campground({
            title: 'Camp with Image',
            geometry: { type: 'Point', coordinates: [77.0, 23.0] },
            images: [{ url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg', filename: 'sample' }],
        });
        const saved = await campground.save();
        expect(saved.images[0].thumbnail).toBe(
            'https://res.cloudinary.com/demo/image/upload/w_200/sample.jpg'
        );
    });

    test('generates popUpMarkup virtual', async () => {
        const campground = new Campground({
            title: 'Popup Camp',
            description: 'A long description for testing',
            geometry: { type: 'Point', coordinates: [77.0, 23.0] },
        });
        const saved = await campground.save();
        const json = saved.toJSON();
        expect(json.properties.popUpMarkup).toContain('Popup Camp');
    });

    test('requires geometry type to be Point', async () => {
        const campground = new Campground({
            title: 'Bad Geometry',
            geometry: { type: 'Polygon', coordinates: [77.0, 23.0] },
        });
        await expect(campground.save()).rejects.toThrow();
    });
});
