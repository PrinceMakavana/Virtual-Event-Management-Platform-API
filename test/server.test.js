const tap = require('tap');
const supertest = require('supertest');
const sequelize = require('../config/database');
const { User, Event, EventRegistration } = require('../models');

// Import app after models are loaded
const app = require('../app');
const server = supertest(app);

const mockOrganizer = {
    name: 'Event Organizer',
    email: 'organizer@events.com',
    password: 'SecurePass123!',
    role: 'organizer'
};

const mockAttendee = {
    name: 'Event Attendee',
    email: 'attendee@events.com',
    password: 'SecurePass123!',
    role: 'attendee'
};

let organizerToken = '';
let attendeeToken = '';
let organizerId = '';
let attendeeId = '';
let eventId = '';

// Setup: Initialize database before all tests
tap.before(async () => {
    try {
        // Sync database (create tables if they don't exist)
        await sequelize.sync({ force: true }); // force: true drops tables first
        console.log('✅ Test database initialized');
    } catch (error) {
        console.error('❌ Database setup failed:', error);
        throw error;
    }
});

// ========================================
// USER REGISTRATION TESTS
// ========================================

tap.test('POST /users/register - should create organizer', async (t) => {
    const response = await server.post('/users/register').send(mockOrganizer);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.id, 'Should return user id');
    t.equal(response.body.name, mockOrganizer.name, 'Should return correct name');
    t.equal(response.body.email, mockOrganizer.email, 'Should return correct email');
    t.equal(response.body.role, 'organizer', 'Should return organizer role');
    t.notOk(response.body.password, 'Should not return password');
    organizerId = response.body.id;
    t.end();
});

tap.test('POST /users/register - should create attendee', async (t) => {
    const response = await server.post('/users/register').send(mockAttendee);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.role, 'attendee', 'Should return attendee role');
    attendeeId = response.body.id;
    t.end();
});

tap.test('POST /users/register - should default to attendee role', async (t) => {
    const response = await server.post('/users/register').send({
        name: 'Default User',
        email: 'default@test.com',
        password: 'password123'
    });
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.role, 'attendee', 'Should default to attendee role');
    t.end();
});

tap.test('POST /users/register - should fail with invalid role', async (t) => {
    const response = await server.post('/users/register').send({
        name: 'Test User',
        email: 'invalid@test.com',
        password: 'password123',
        role: 'admin'
    });
    t.equal(response.status, 400, 'Should return 400 for invalid role');
    t.match(response.body.message, /organizer.*attendee/i, 'Error should mention valid roles');
    t.end();
});

tap.test('POST /users/register - should fail with duplicate email', async (t) => {
    const response = await server.post('/users/register').send(mockOrganizer);
    t.equal(response.status, 400, 'Should return 400 for duplicate email');
    t.match(response.body.message, /already in use/i, 'Error should mention email already in use');
    t.end();
});

tap.test('POST /users/register - should fail with missing fields', async (t) => {
    const response = await server.post('/users/register').send({
        name: 'Test User',
        email: 'test@example.com'
    });
    t.equal(response.status, 400, 'Should return 400 for missing password');
    t.end();
});

// ========================================
// USER LOGIN TESTS
// ========================================

tap.test('POST /users/login - organizer should login successfully', async (t) => {
    const response = await server.post('/users/login').send({
        email: mockOrganizer.email,
        password: mockOrganizer.password
    });
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.token, 'Should return a token');
    organizerToken = response.body.token;
    t.end();
});

tap.test('POST /users/login - attendee should login successfully', async (t) => {
    const response = await server.post('/users/login').send({
        email: mockAttendee.email,
        password: mockAttendee.password
    });
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(response.body.token, 'Should return a token');
    attendeeToken = response.body.token;
    t.end();
});

tap.test('POST /users/login - should fail with wrong password', async (t) => {
    const response = await server.post('/users/login').send({
        email: mockOrganizer.email,
        password: 'wrongpassword'
    });
    t.equal(response.status, 401, 'Should return 401 for wrong password');
    t.match(response.body.message, /invalid password/i, 'Error should mention invalid password');
    t.end();
});

tap.test('POST /users/login - should fail with non-existent email', async (t) => {
    const response = await server.post('/users/login').send({
        email: 'nonexistent@example.com',
        password: 'password123'
    });
    t.equal(response.status, 404, 'Should return 404 for non-existent user');
    t.end();
});

// ========================================
// EVENT CREATION TESTS
// ========================================

tap.test('POST /events - should fail without authentication', async (t) => {
    const response = await server.post('/events').send({
        title: 'Tech Conference',
        description: 'Annual tech event',
        date: '2025-12-15',
        time: '10:00'
    });
    t.equal(response.status, 401, 'Should return 401 without token');
    t.match(response.body.message, /unauthorized/i, 'Error should mention unauthorized');
    t.end();
});

tap.test('POST /events - attendee should not create event', async (t) => {
    const response = await server
        .post('/events')
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send({
            title: 'Tech Conference',
            description: 'Annual tech event',
            date: '2025-12-15',
            time: '10:00'
        });
    t.equal(response.status, 403, 'Should return 403 for attendee');
    t.match(response.body.message, /organizer/i, 'Error should mention organizers only');
    t.end();
});

tap.test('POST /events - organizer should create event', async (t) => {
    const response = await server
        .post('/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Tech Conference 2025',
            description: 'Annual technology conference with industry leaders',
            date: '2025-12-15',
            time: '10:00:00',
            location: 'https://zoom.us/meeting/123',
            maxParticipants: 100
        });
    t.equal(response.status, 201, 'Should return 201 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.ok(response.body.data.id, 'Should return event id');
    t.equal(response.body.data.title, 'Tech Conference 2025', 'Should return correct title');
    t.equal(response.body.data.organizerId, organizerId, 'Should be associated with organizer');
    eventId = response.body.data.id;
    t.end();
});

tap.test('POST /events - should fail with missing required fields', async (t) => {
    const response = await server
        .post('/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Incomplete Event',
            description: 'Missing date and time'
        });
    t.equal(response.status, 400, 'Should return 400 for missing fields');
    t.match(response.body.message, /required/i, 'Error should mention required fields');
    t.end();
});

tap.test('POST /events - should fail with invalid date', async (t) => {
    const response = await server
        .post('/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Invalid Date Event',
            description: 'Event with invalid date',
            date: 'invalid-date',
            time: '10:00'
        });
    t.equal(response.status, 400, 'Should return 400 for invalid date');
    t.match(response.body.message, /invalid date/i, 'Error should mention invalid date');
    t.end();
});

// ========================================
// EVENT RETRIEVAL TESTS
// ========================================

tap.test('GET /events - should fail without authentication', async (t) => {
    const response = await server.get('/events');
    t.equal(response.status, 401, 'Should return 401 without token');
    t.end();
});

tap.test('GET /events - should get all events', async (t) => {
    const response = await server
        .get('/events')
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.ok(Array.isArray(response.body.data), 'Should return array of events');
    t.ok(response.body.results >= 1, 'Should have at least 1 event');
    t.end();
});

tap.test('GET /events/:id - should get single event', async (t) => {
    const response = await server
        .get(`/events/${eventId}`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.data.id, eventId, 'Should return correct event');
    t.ok(response.body.data.participantCount !== undefined, 'Should include participant count');
    t.ok(response.body.data.organizer, 'Should include organizer details');
    t.end();
});

tap.test('GET /events/:id - should fail for non-existent event', async (t) => {
    const response = await server
        .get('/events/99999')
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent event');
    t.match(response.body.message, /not found/i, 'Error should mention not found');
    t.end();
});

// ========================================
// EVENT REGISTRATION TESTS
// ========================================

tap.test('POST /events/:id/register - should register attendee for event', async (t) => {
    const response = await server
        .post(`/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 201, 'Should return 201 status');
    t.equal(response.body.status, 'success', 'Should return success status');
    t.match(response.body.message, /registered/i, 'Should confirm registration');
    t.ok(response.body.data.id, 'Should return registration id');
    t.end();
});

tap.test('POST /events/:id/register - should fail for duplicate registration', async (t) => {
    const response = await server
        .post(`/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 400, 'Should return 400 for duplicate registration');
    t.match(response.body.message, /already registered/i, 'Error should mention already registered');
    t.end();
});

tap.test('POST /events/:id/register - should fail for non-existent event', async (t) => {
    const response = await server
        .post('/events/99999/register')
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent event');
    t.end();
});

tap.test('GET /events/my-registrations - should get user registrations', async (t) => {
    const response = await server
        .get('/events/my-registrations')
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(Array.isArray(response.body.data), 'Should return array of registrations');
    t.equal(response.body.results, 1, 'Should have 1 registration');
    t.ok(response.body.data[0].event, 'Should include event details');
    t.end();
});

tap.test('GET /events/:id/participants - should get event participants', async (t) => {
    const response = await server
        .get(`/events/${eventId}/participants`)
        .set('Authorization', `Bearer ${organizerToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.ok(Array.isArray(response.body.data), 'Should return array of participants');
    t.equal(response.body.results, 1, 'Should have 1 participant');
    t.ok(response.body.data[0].user, 'Should include user details');
    t.end();
});

// ========================================
// EVENT UPDATE TESTS
// ========================================

tap.test('PUT /events/:id - attendee should not update event', async (t) => {
    const response = await server
        .put(`/events/${eventId}`)
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send({
            title: 'Updated Title'
        });
    t.equal(response.status, 403, 'Should return 403 for attendee');
    t.end();
});

tap.test('PUT /events/:id - organizer should update their event', async (t) => {
    const response = await server
        .put(`/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Tech Conference 2025 - Updated',
            maxParticipants: 150
        });
    t.equal(response.status, 200, 'Should return 200 status');
    t.equal(response.body.data.title, 'Tech Conference 2025 - Updated', 'Should update title');
    t.equal(response.body.data.maxParticipants, 150, 'Should update max participants');
    t.end();
});

tap.test('PUT /events/:id - should fail for non-existent event', async (t) => {
    const response = await server
        .put('/events/99999')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Updated'
        });
    t.equal(response.status, 404, 'Should return 404 for non-existent event');
    t.end();
});

// ========================================
// EVENT CANCELLATION TESTS
// ========================================

tap.test('DELETE /events/:id/register - should cancel registration', async (t) => {
    const response = await server
        .delete(`/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.match(response.body.message, /cancelled/i, 'Should confirm cancellation');
    t.end();
});

tap.test('DELETE /events/:id/register - should fail for non-existent registration', async (t) => {
    const response = await server
        .delete(`/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent registration');
    t.end();
});

// ========================================
// EVENT DELETION TESTS
// ========================================

tap.test('DELETE /events/:id - attendee should not delete event', async (t) => {
    const response = await server
        .delete(`/events/${eventId}`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(response.status, 403, 'Should return 403 for attendee');
    t.end();
});

tap.test('DELETE /events/:id - organizer should delete their event', async (t) => {
    const response = await server
        .delete(`/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`);
    t.equal(response.status, 200, 'Should return 200 status');
    t.match(response.body.message, /deleted/i, 'Should confirm deletion');
    
    // Verify event is deleted
    const getResponse = await server
        .get(`/events/${eventId}`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(getResponse.status, 404, 'Deleted event should not be found');
    t.end();
});

tap.test('DELETE /events/:id - should fail for non-existent event', async (t) => {
    const response = await server
        .delete('/events/99999')
        .set('Authorization', `Bearer ${organizerToken}`);
    t.equal(response.status, 404, 'Should return 404 for non-existent event');
    t.end();
});

// ========================================
// AUTHORIZATION TESTS
// ========================================

tap.test('Authorization - different organizer cannot update event', async (t) => {
    // Create another organizer
    const organizer2 = {
        name: 'Another Organizer',
        email: 'organizer2@events.com',
        password: 'SecurePass123!',
        role: 'organizer'
    };
    
    await server.post('/users/register').send(organizer2);
    const loginResponse = await server.post('/users/login').send({
        email: organizer2.email,
        password: organizer2.password
    });
    const organizer2Token = loginResponse.body.token;
    
    // Create event with organizer 2
    const createResponse = await server
        .post('/events')
        .set('Authorization', `Bearer ${organizer2Token}`)
        .send({
            title: 'Organizer 2 Event',
            description: 'Event by organizer 2',
            date: '2025-12-20',
            time: '14:00'
        });
    const event2Id = createResponse.body.data.id;
    
    // Try to update with organizer 1's token
    const updateResponse = await server
        .put(`/events/${event2Id}`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Hacked Title'
        });
    t.equal(updateResponse.status, 403, 'Should return 403 for unauthorized organizer');
    t.match(updateResponse.body.message, /not authorized/i, 'Error should mention not authorized');
    t.end();
});

// ========================================
// MAX PARTICIPANTS TEST
// ========================================

tap.test('Event registration - should fail when event is full', async (t) => {
    // Create event with max 1 participant
    const eventResponse = await server
        .post('/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
            title: 'Limited Event',
            description: 'Event with max 1 participant',
            date: '2025-12-25',
            time: '15:00',
            maxParticipants: 1
        });
    const limitedEventId = eventResponse.body.data.id;
    
    // Register first attendee
    const reg1 = await server
        .post(`/events/${limitedEventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    t.equal(reg1.status, 201, 'First registration should succeed');
    
    // Create another attendee
    const attendee2 = {
        name: 'Second Attendee',
        email: 'attendee2@events.com',
        password: 'SecurePass123!',
        role: 'attendee'
    };
    await server.post('/users/register').send(attendee2);
    const login2 = await server.post('/users/login').send({
        email: attendee2.email,
        password: attendee2.password
    });
    const attendee2Token = login2.body.token;
    
    // Try to register second attendee
    const reg2 = await server
        .post(`/events/${limitedEventId}/register`)
        .set('Authorization', `Bearer ${attendee2Token}`);
    t.equal(reg2.status, 400, 'Should return 400 when event is full');
    t.match(reg2.body.message, /full/i, 'Error should mention event is full');
    t.end();
});

// Cleanup: Close database connection after all tests
tap.teardown(async () => {
    try {
        await sequelize.close();
        console.log('✅ Database connection closed');
    } catch (error) {
        console.error('❌ Error closing database:', error);
    }
});