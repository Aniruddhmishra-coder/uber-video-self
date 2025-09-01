# POST /users/register

Create a new user account.

> Note: the actual full path depends on how the router is mounted in your app (example: `/api/user/register`). This document describes the route at `/users/register`.

## HTTP
- Method: POST  
- URL: /users/register  
- Headers:
  - Content-Type: application/json

## Request body
JSON object with these fields:

- fullname (object)
  - firstname (string) — required, 3–30 chars
  - lastname (string) — optional
- email (string) — required, valid email
- password (string) — required, minimum 6 characters

Example:
```json
{
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john@example.com",
  "password": "S3cureP@ss"
}
```

## Validation rules
- `fullname.firstname` — required, min 3, max 30
- `email` — valid email format
- `password` — min length 6

## Responses

- 201 Created  
  - Returned when user is created successfully.  
  - Example response:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "64f8c2e2b6c2e2b6c2e2b6c2",
        "email": "john@example.com",
        "fullname": {
          "firstname": "John",
          "lastname": "Doe"
        }
      }
    }
    ```
  - Note: password is not returned (it is hashed and `select: false` in the schema).

- 400 Bad Request  
  - Validation errors. Example:
    ```json
    {
      "errors": [
        { "msg": "First name must be between 3 and 30 characters", "param": "fullname.firstname" }
      ]
    }
    ```

- 409 Conflict  
  - When an account with the given email already exists. (Implement this check in service/controller.)

- 500 Internal Server Error  
  - Generic server error response.

## Notes / Best practices
- Hash the password once (either in controller or service) before saving to DB.
- Ensure you explicitly select the password when comparing (because schema uses `select: false`).
- Return only necessary user fields to the client.
- Protect JWT secret via environment variable (`JWT_SECRET`) and do not hardcode it.
- If your router is mounted at `/api/user`, use `POST /api/user/register` instead of `/users/register`.

## Example curl
```bash
curl -X POST http://localhost:4000/users/register \
  -H "Content-Type: application/json" \
  -d '{"fullname":{"firstname":"John","lastname":"Doe"},"email":"john@example.com","password":"S3cureP@ss"}'
```

---

# POST /users/login

Authenticate an existing user and receive a JWT token.

> Note: the actual full path depends on how the router is mounted in your app (example: `/api/user/login`). This document describes the route at `/users/login`.

## HTTP
- Method: POST  
- URL: /users/login  
- Headers:
  - Content-Type: application/json

## Request body
JSON object with these fields:

- email (string) — required, valid email
- password (string) — required

Example:
```json
{
  "email": "john@example.com",
  "password": "S3cureP@ss"
}
```

## Validation rules
- `email` — valid email format
- `password` — required

## Responses

- 200 OK  
  - Returned when login is successful.  
  - Example response:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "64f8c2e2b6c2e2b6c2e2b6c2",
        "email": "john@example.com",
        "fullname": {
          "firstname": "John",
          "lastname": "Doe"
        }
      }
    }
    ```

- 400 Bad Request  
  - Validation errors. Example:
    ```json
    {
      "errors": [
        { "msg": "Invalid email format", "param": "email" }
      ]
    }
    ```

- 401 Unauthorized  
  - Returned when email or password is incorrect. Example:
    ```json
    {
      "error": "Invalid email or password"
    }
    ```

- 500 Internal Server Error  
  - Generic server error response.

## Notes / Best practices
- Passwords are compared using a secure hash.
- JWT token is returned for authenticated sessions.
- Only necessary user fields are returned.
- If your router is mounted at `/api/user`, use `POST /api/user/login` instead of `/users/login`.

## Example curl
```bash
curl -X POST http://localhost:4000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"S3cureP@ss"}'
```