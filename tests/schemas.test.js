const { campgroundSchema, reviewSchema, userSchema } = require('../schemas');

describe('Campground Schema Validation', () => {
    test('accepts valid campground data', () => {
        const data = {
            campground: {
                title: 'Test Camp',
                price: 25,
                location: 'Test City',
                description: 'A nice campground',
            },
        };
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeUndefined();
    });

    test('rejects campground without title', () => {
        const data = {
            campground: {
                price: 25,
                location: 'Test City',
                description: 'A nice campground',
            },
        };
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects campground with negative price', () => {
        const data = {
            campground: {
                title: 'Test',
                price: -5,
                location: 'Test City',
                description: 'A nice campground',
            },
        };
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects campground with HTML in title', () => {
        const data = {
            campground: {
                title: '<script>alert("xss")</script>',
                price: 25,
                location: 'Test City',
                description: 'A nice campground',
            },
        };
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('accepts deleteImages array', () => {
        const data = {
            campground: {
                title: 'Test',
                price: 25,
                location: 'Test City',
                description: 'Test',
            },
            deleteImages: ['file1.jpg', 'file2.jpg'],
        };
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeUndefined();
    });
});

describe('Review Schema Validation', () => {
    test('accepts valid review', () => {
        const data = { review: { rating: 4, body: 'Great campground!' } };
        const { error } = reviewSchema.validate(data);
        expect(error).toBeUndefined();
    });

    test('rejects rating above 5', () => {
        const data = { review: { rating: 6, body: 'Too good' } };
        const { error } = reviewSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects rating below 1', () => {
        const data = { review: { rating: 0, body: 'Bad' } };
        const { error } = reviewSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects review with HTML in body', () => {
        const data = { review: { rating: 3, body: '<img src=x onerror=alert(1)>' } };
        const { error } = reviewSchema.validate(data);
        expect(error).toBeDefined();
    });
});

describe('User Schema Validation', () => {
    test('accepts valid user data', () => {
        const data = { username: 'testuser', email: 'test@example.com', password: 'securepassword' };
        const { error } = userSchema.validate(data);
        expect(error).toBeUndefined();
    });

    test('rejects username shorter than 3 chars', () => {
        const data = { username: 'ab', email: 'test@example.com', password: 'securepassword' };
        const { error } = userSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects invalid email', () => {
        const data = { username: 'testuser', email: 'not-an-email', password: 'securepassword' };
        const { error } = userSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects password shorter than 8 chars', () => {
        const data = { username: 'testuser', email: 'test@example.com', password: 'short' };
        const { error } = userSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects HTML in username', () => {
        const data = {
            username: '<script>alert(1)</script>',
            email: 'test@example.com',
            password: 'securepassword',
        };
        const { error } = userSchema.validate(data);
        expect(error).toBeDefined();
    });
});
