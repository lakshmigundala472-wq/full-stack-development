# Task 2: Social Media Platform

## Enhanced Features

- JWT authentication with password hashing
- Create posts with comments and likes
- Follow/unfollow system
- Profile page with follower counts
- Feed updates with like/follow state
- Token-based protected API routes

## Run

```bash
cd task2-social-media
npm install
npm start
```

Open `http://localhost:3001`.

## Endpoints

- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/profile`
- GET `/api/posts`
- POST `/api/posts`
- POST `/api/comments`
- POST `/api/like`
- POST `/api/follow`

## Notes

- Website stores auth tokens in browser local storage.
- The backend data is persisted in `data/db.json`.
