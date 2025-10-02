# Todo List Backend (Node.js + MongoDB)

A simple Todo API with authentication (signup/login) and protected CRUD endpoints using Express, MongoDB (Mongoose), and JWT.

## Features

- User signup and login with hashed passwords (bcrypt)
- JWT-based authentication middleware
- CRUD for todos scoped to the authenticated user
- MongoDB with Mongoose models
- CORS + JSON body parsing + request logging (morgan)

## Endpoints

- `GET /` Health check
- `POST /api/auth/signup` { name?, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/todos` (Authorization: Bearer <token>)
- `POST /api/todos` { title } (Authorization: Bearer <token>)
- `PUT /api/todos/:id` { title?, completed? } (Authorization: Bearer <token>)
- `DELETE /api/todos/:id` (Authorization: Bearer <token>)

## Setup

1. Copy `.env.example` to `.env` and set values:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/todo_app
JWT_SECRET=supersecretchangeme
```

2. Install dependencies:

```
npm install
```

3. Run in dev mode (auto-restart):

```
npm run dev
```

4. Or run in prod mode:

```
npm start
```

## Notes

- This project uses ESM (`type: module`).
- Ensure MongoDB is running locally or provide a connection string to MongoDB Atlas in `MONGODB_URI`.
