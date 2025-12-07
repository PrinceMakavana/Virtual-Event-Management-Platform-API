# Virtual Event Management Platform API

A comprehensive backend system for managing virtual events with user authentication, event scheduling, and participant management. Built with Node.js, Express.js, and PostgreSQL.

## 🌟 Overview

This platform enables users to create and manage virtual events with role-based access control. Organizers can create, update, and delete events, while attendees can browse events and register for them. The system features secure JWT authentication, email notifications, and comprehensive participant management.

## ✨ Features

- **🔐 Secure Authentication** - JWT-based authentication with bcrypt password hashing
- **👥 Role-Based Access** - Organizers and attendees with different permissions
- **📅 Event Management** - Complete CRUD operations for events
- **🎟️ Participant Registration** - Register, view, and cancel event registrations
- **📧 Email Notifications** - Async email confirmations on successful registration
- **🛡️ Authorization** - Role-based and ownership-based access control
- **✅ Input Validation** - Comprehensive validation for all endpoints
- **🧪 Fully Tested** - 79 passing tests covering all functionality

## 📋 Prerequisites

- **Node.js** (>= 18.0.0)
- **npm** (comes with Node.js)
- **PostgreSQL** (>= 12.0)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd virtual-event-management-api
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key_here
SALT_ROUNDS=10

# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=event_management_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password
```

### 3. Start the Server

```bash
npm start
```

The server will start on `http://localhost:3000`

### 4. Run Tests

```bash
npm test
```

Expected output: **79 passing tests** ✅

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

---

## Authentication Endpoints

### Register User

```http
POST /register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "organizer"  // or "attendee" (default: "attendee")
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "organizer",
  "createdAt": "2025-12-07T12:00:00.000Z",
  "updatedAt": "2025-12-07T12:00:00.000Z"
}
```

### Login User

```http
POST /login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

> **Note:** Copy this token and use it in the `Authorization` header for all protected requests.

---

## Event Management Endpoints

> **🔒 All event endpoints require authentication**  
> Add header: `Authorization: Bearer <your_token>`

### Create Event (Organizers Only)

```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Tech Conference 2025",
  "description": "Annual technology conference",
  "date": "2025-12-15",
  "time": "10:00:00",
  "location": "https://zoom.us/meeting/123",  // optional
  "maxParticipants": 100  // optional
}
```

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Tech Conference 2025",
    "description": "Annual technology conference",
    "date": "2025-12-15",
    "time": "10:00:00",
    "location": "https://zoom.us/meeting/123",
    "maxParticipants": 100,
    "organizerId": 1,
    "createdAt": "2025-12-07T12:00:00.000Z",
    "updatedAt": "2025-12-07T12:00:00.000Z"
  }
}
```

### Get All Events

```http
GET /events
Authorization: Bearer <token>
```

**Optional Query Parameters:**
- `startDate` - Filter from date (YYYY-MM-DD)
- `endDate` - Filter to date (YYYY-MM-DD)
- `organizerId` - Filter by organizer
- `limit` - Limit number of results
- `offset` - Skip number of results (pagination)

**Example with filters:**
```http
GET /events?startDate=2025-12-01&endDate=2025-12-31&limit=10
```

**Response (200):**
```json
{
  "status": "success",
  "results": 2,
  "data": [
    {
      "id": 1,
      "title": "Tech Conference 2025",
      "description": "Annual technology conference",
      "date": "2025-12-15",
      "time": "10:00:00",
      "location": "https://zoom.us/meeting/123",
      "maxParticipants": 100,
      "organizerId": 1,
      "organizer": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2025-12-07T12:00:00.000Z",
      "updatedAt": "2025-12-07T12:00:00.000Z"
    }
  ]
}
```

### Get Single Event

```http
GET /events/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Tech Conference 2025",
    "description": "Annual technology conference",
    "date": "2025-12-15",
    "time": "10:00:00",
    "location": "https://zoom.us/meeting/123",
    "maxParticipants": 100,
    "organizerId": 1,
    "participantCount": 25,
    "organizer": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "createdAt": "2025-12-07T12:00:00.000Z",
    "updatedAt": "2025-12-07T12:00:00.000Z"
  }
}
```

### Update Event (Organizers Only, Own Events)

```http
PUT /events/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Tech Conference 2025 - Updated",
  "maxParticipants": 150
}
```

> **Note:** You can update any combination of: `title`, `description`, `date`, `time`, `location`, `maxParticipants`

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Tech Conference 2025 - Updated",
    "maxParticipants": 150,
    ...
  }
}
```

### Delete Event (Organizers Only, Own Events)

```http
DELETE /events/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Event deleted successfully"
}
```

---

## Participant Management Endpoints

### Register for Event

```http
POST /events/:id/register
Authorization: Bearer <token>
```

**Response (201):**
```json
{
  "status": "success",
  "message": "Successfully registered for event",
  "data": {
    "id": 1,
    "eventId": 1,
    "userId": 2,
    "status": "registered",
    "createdAt": "2025-12-07T12:00:00.000Z",
    "updatedAt": "2025-12-07T12:00:00.000Z"
  }
}
```

> **📧 Email Notification:** User receives a confirmation email with event details

### Get My Registrations

```http
GET /events/my-registrations
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "results": 2,
  "data": [
    {
      "id": 1,
      "eventId": 1,
      "userId": 2,
      "status": "registered",
      "event": {
        "id": 1,
        "title": "Tech Conference 2025",
        "date": "2025-12-15",
        "time": "10:00:00",
        "organizer": {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com"
        }
      },
      "createdAt": "2025-12-07T12:00:00.000Z"
    }
  ]
}
```

### Get Event Participants

```http
GET /events/:id/participants
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "results": 25,
  "data": [
    {
      "id": 1,
      "eventId": 1,
      "userId": 2,
      "status": "registered",
      "user": {
        "id": 2,
        "name": "Jane Smith",
        "email": "jane@example.com"
      },
      "createdAt": "2025-12-07T12:00:00.000Z"
    }
  ]
}
```

### Cancel Registration

```http
DELETE /events/:id/register
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Registration cancelled successfully"
}
```

---

## Health Check

```http
GET /health
```

**Response (200):**
```json
{
  "status": "OK",
  "timestamp": "2025-12-07T12:00:00.000Z"
}
```

---

## 📁 Project Structure

```
virtual-event-management-api/
├── app.js                          # Application entry point
├── config/
│   └── database.js                 # PostgreSQL configuration
├── controllers/
│   ├── usersController.js          # User controller
│   └── eventsController.js         # Event controller
├── middleware/
│   ├── auth.js                     # JWT authentication middleware
│   ├── authorize.js                # Role-based authorization
│   ├── errorHandler.js             # Global error handler
│   ├── logger.js                   # Request logger
│   └── validator.js                # Input validation
├── models/
│   ├── index.js                    # Model associations
│   ├── usersModel.js               # User model
│   ├── eventModel.js               # Event model
│   └── eventRegistrationModel.js   # EventRegistration model
├── routes/
│   ├── usersRoute.js               # User authentication routes
│   ├── eventsRoute.js              # Event management routes
│   └── healthRoute.js              # Health check route
├── services/
│   ├── usersService.js             # User business logic
│   ├── eventsService.js            # Event business logic
│   └── emailService.js             # Email notification service
├── utils/
│   └── AppError.js                 # Custom error class
├── test/
│   └── server.test.js              # Comprehensive test suite (79 tests)
├── .env                            # Environment variables (not in git)
├── .gitignore
├── package.json
└── README.md
```

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js (>= 18.0.0) |
| **Framework** | Express.js 5.1.0 |
| **Database** | PostgreSQL with Sequelize ORM |
| **Authentication** | JWT (jsonwebtoken) |
| **Password Hashing** | bcrypt |
| **Testing** | Tap (79 passing tests) |
| **HTTP Client** | Supertest |
| **Environment** | dotenv |

## 🗄️ Database Models

### User Model
```javascript
{
  id: INTEGER (Primary Key, Auto-increment),
  name: STRING (Required),
  email: STRING (Unique, Required),
  password: STRING (Hashed, Required),
  role: ENUM('organizer', 'attendee') (Required, Default: 'attendee'),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP
}
```

### Event Model
```javascript
{
  id: INTEGER (Primary Key, Auto-increment),
  title: STRING (Required),
  description: TEXT (Required),
  date: DATEONLY (Required),
  time: TIME (Required),
  location: STRING (Optional),
  maxParticipants: INTEGER (Optional),
  organizerId: INTEGER (Foreign Key -> User.id, Required),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP
}
```

### EventRegistration Model
```javascript
{
  id: INTEGER (Primary Key, Auto-increment),
  eventId: INTEGER (Foreign Key -> Event.id, Required),
  userId: INTEGER (Foreign Key -> User.id, Required),
  status: ENUM('registered', 'cancelled') (Required, Default: 'registered'),
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  UNIQUE(eventId, userId)
}
```

**Relationships:**
- User `hasMany` Events (as organizer)
- Event `belongsTo` User (organizer)
- User `belongsToMany` Events (through EventRegistration)
- Event `belongsToMany` Users (participants)

## 🔒 Security Features

1. **Password Security**
   - Passwords hashed using bcrypt with configurable salt rounds
   - Passwords never returned in API responses

2. **JWT Authentication**
   - Tokens expire after 1 hour
   - Secure token verification on protected routes
   - User information and role embedded in token payload

3. **Role-Based Authorization**
   - Organizers: Can create, update, delete events
   - Attendees: Can view events and register
   - Ownership verification for event modifications

4. **Input Validation**
   - Required field validation
   - Role validation (organizer/attendee)
   - Date and time format validation
   - Max participants validation

5. **User Isolation**
   - Users can only modify their own events
   - Organizers cannot modify other organizers' events

## ✅ Testing

The project includes a comprehensive test suite with **79 passing tests**:

### Test Coverage
- ✅ User registration with roles (6 tests)
- ✅ User login validation (4 tests)
- ✅ Event creation (6 tests)
- ✅ Event retrieval (4 tests)
- ✅ Event registration (5 tests)
- ✅ Event updates (3 tests)
- ✅ Event cancellation (2 tests)
- ✅ Event deletion (3 tests)
- ✅ Authorization checks (1 test)
- ✅ Max participants validation (1 test)

### Run Tests
```bash
npm test
```

**Expected Output:**
```
✅ Test database initialized
✅ Database connection closed

PASS  test/server.test.js 79 OK 2.9s

Asserts:  79 pass  0 fail  79 of 79 complete
Suites:    1 pass  0 fail    1 of 1 complete
```

## 📊 HTTP Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors, missing fields |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server errors |

## 🔧 Error Response Format

All errors follow a consistent format:

```json
{
  "status": "fail",
  "message": "Error description here"
}
```

### Common Errors

**401 Unauthorized:**
```json
{
  "status": "fail",
  "message": "Unauthorized: No token provided"
}
```

**403 Forbidden:**
```json
{
  "status": "fail",
  "message": "Access denied. Only organizers can perform this action"
}
```

**400 Bad Request:**
```json
{
  "status": "fail",
  "message": "Title, Description, Date, and Time are required"
}
```

**404 Not Found:**
```json
{
  "status": "fail",
  "message": "Event not found"
}
```

## 🎯 Usage Example

### Complete Flow

```bash
# 1. Register as organizer
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Organizer","email":"organizer@test.com","password":"pass123","role":"organizer"}'

# 2. Login and get token
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"organizer@test.com","password":"pass123"}'

# Save the token from response

# 3. Create an event
curl -X POST http://localhost:3000/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_token>" \
  -d '{"title":"Tech Conference","description":"Annual tech event","date":"2025-12-15","time":"10:00"}'

# 4. Register as attendee
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Attendee","email":"attendee@test.com","password":"pass123","role":"attendee"}'

# 5. Login as attendee
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"attendee@test.com","password":"pass123"}'

# 6. Register for event
curl -X POST http://localhost:3000/events/1/register \
  -H "Authorization: Bearer <attendee_token>"

# 7. View my registrations
curl -X GET http://localhost:3000/events/my-registrations \
  -H "Authorization: Bearer <attendee_token>"
```

## 📧 Email Notifications

When a user successfully registers for an event, they receive a confirmation email:

```
========== EMAIL SENT ==========
To: attendee@test.com
Subject: Registration Confirmation - Tech Conference

Dear Jane Attendee,

You have successfully registered for the event: "Tech Conference"

Event Details:
- Date: 2025-12-15
- Time: 10:00:00
- Description: Annual tech event
- Location: https://zoom.us/meeting/123

We look forward to seeing you at the event!

Best regards,
Virtual Event Management Team
================================
```

> **Note:** Currently using mock email service (console.log). Can be easily replaced with Nodemailer or SendGrid for production.

## 👨‍💻 Author

[Prince Makavana](https://princemakavana.com/)

**Built with ❤️ using Node.js, Express.js, and PostgreSQL**