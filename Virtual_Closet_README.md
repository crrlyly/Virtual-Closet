# Virtual Closet

**An AI-powered wardrobe organizer and outfit recommendation project.**

> **Status: Work in progress.** This repository is currently focused on backend development and experimentation. The API routes can be exercised with Postman; the React interface is not yet a complete end-to-end wardrobe application.

Virtual Closet explores two related AI workflows: automatically classifying clothing from images and suggesting outfits using items in a user's own wardrobe. The project uses a locally hosted model through **Ollama**, a **Node.js / Express** API, and **MySQL** for wardrobe data.

## Features and current progress

| Component | Current state |
| --- | --- |
| Account signup and login | Backend routes implemented using Argon2id password hashing and Redis-backed sessions |
| Clothing image classification | Backend workflow implemented: optimize image with Sharp, request structured classification from Ollama, validate category/subcategory, upload image to Cloudinary, and insert metadata into MySQL |
| Wardrobe search | User-scoped SQL search with optional filters and pagination |
| AI outfit recommendations | Backend agent loop implemented with Ollama function calling; can use wardrobe search and weather tools |
| Weather-aware suggestions | Uses the National Weather Service API for forecast data; summarizes relevant conditions before returning tool results to the model |
| MCP exploration | Separate experimental MCP client/server demonstrating tool discovery and `getClosetCategories` — not integrated into the main outfit-generation route |
| Frontend | React/Vite/TypeScript project with authentication screens and early closet UI; fuller interface and integration are in progress |

These features represent code currently in the repository, not a claim that the product is production-ready or fully tested.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **AI:** Ollama (local model inference and tool calling)
- **Database:** MySQL (`mysql2`)
- **Authentication/session storage:** Argon2id, `express-session`, Redis
- **Images:** Sharp and Cloudinary
- **Weather:** National Weather Service (`api.weather.gov`)
- **MCP prototype:** Model Context Protocol client/server packages and Zod

## How the AI workflows work

### Clothing classification

1. An authenticated user submits a clothing image to the backend.
2. Sharp resizes and compresses the image before inference.
3. A vision-capable Ollama model receives the image and a classification prompt requesting a JSON response (category, subcategory, styles, colors, pattern, fit, sleeve length).
4. The backend parses the response and checks that the category/subcategory combination belongs to the supported taxonomy.
5. The optimized image is uploaded to Cloudinary and its metadata is saved in MySQL.

**Development note:** The current classification controller calls a local file-reading helper (`convertBase64`) on the submitted `image` value. This path is still being developed and is not yet a general browser image-upload flow.

### Outfit recommendation agent

```text
User request + optional location
           |
           v
   Express outfit endpoint
           |
           v
  Ollama + outfit system prompt
           |
           v
  Model requests tool calls?
       /         \
     Yes          No
      |            |
 Tool registry   Final response
      |
      +-- searchClothing -> MySQL wardrobe data
      |
      +-- getWeather -> api.weather.gov
      |
      v
 Append tool results to conversation
      |
      +------> Call model again (bounded loop)
```

The model can select tools based on the user's request. The backend executes the requested function, appends its result as a tool message, and calls the model again until it produces an answer or reaches the **15-step limit**. The API response includes the final message and a record of tool results.

`searchClothing` restricts queries to the signed-in user's items and supports category, subcategory, style, color, exclusion, pattern, fit, sleeve length, limit, and offset filters. `getWeather` obtains hourly forecast data and condenses it into a date, temperature range, maximum precipitation probability, and distinct forecast conditions to reduce unnecessary tool-output context.

## Repository structure

```text
client/
  src/
    components/       # Auth and early closet UI
    pages/
    services/         # Frontend auth API requests
server/
  config/             # Database, Redis, Cloudinary configuration
  controllers/        # Auth, clothing classification, outfit generation
  mcp/                # Standalone MCP client/server experiment
  prompts/            # Clothing taxonomy and AI instructions
  routes/             # Express endpoints
  services/           # Ollama and image upload services
  tools/              # Tool schemas, registry, search and weather logic
  test/               # Development/test utilities
```

## Running locally (development)

**Prerequisites:** Node.js, MySQL, Redis, Cloudinary credentials, and a running Ollama server with an appropriate vision model for image classification and a tool-capable model for outfit generation.

1. Clone the repository.
2. Install dependencies separately in `server` and `client`:

   ```bash
   cd server
   npm install
   ```

   In a second terminal:

   ```bash
   cd client
   npm install
   ```

3. Configure a local `server/.env` file. The code references the following environment variables:

   ```dotenv
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=your_database
   REDIS_URL=redis://localhost:6379
   SESSION_SECRET=replace_with_a_long_random_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   OLLAMA_URL=http://localhost:11434
   OLLAMA_MODEL=your_vision_model
   OLLAMA_MODEL2=your_tool_capable_model
   ```

   The repository does **not** currently include a database migration or SQL setup script, so MySQL schema setup must be provided separately. The backend expects `users` and `clothing` tables, among other matching fields referenced by its queries.

4. Run the backend and frontend in their respective directories:

   ```bash
   # from server/
   npm run dev
   ```

   ```bash
   # from client/
   npm run dev
   ```

The backend defaults to `http://localhost:3000`; the frontend dev server is configured through Vite. The current server CORS origin is `http://localhost:5173`.

## API routes

These routes are present in the repository, but the project remains in active development.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in and establish a session |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/currentUser` | Retrieve the session's user (implementation still needs cleanup) |
| PATCH | `/api/auth/` | User update route (implementation still needs cleanup) |
| POST | `/api/chat/` | Classify and store a clothing image |
| POST | `/api/outfits/test-search` | Test wardrobe search filters |
| POST | `/api/outfits/generate` | Generate a tool-assisted outfit recommendation |

The classification and outfit routes require an authenticated session. For Postman testing, log in first and preserve the session cookie.

Example request body for `POST /api/outfits/generate`:

```json
{
  "message": "Suggest an outfit from my closet for a rainy day.",
  "location": {
    "latitude": 39.9,
    "longitude": -75.0
  }
}
```

The coordinates above are illustrative. Weather lookup needs a usable location, and weather availability depends on the external service. For `POST /api/chat/`, the current development code expects `image` to be a file path readable by the backend (not yet a normal frontend upload).

## MCP experiment

The `server/mcp/` folder contains a **standalone proof of concept** using a local stdio MCP transport. The sample server exposes a `getClosetCategories` tool and the client demonstrates listing and calling the tool. The main outfit agent currently uses **direct Ollama tool definitions and an application-level tool registry**, rather than routing its tools through MCP.

## Planned improvements

- Complete the closet interface, upload flow, and image gallery
- Connect the frontend to clothing classification and outfit recommendations
- Improve and test image input handling and API validation
- Fix leftover authentication/account endpoint inconsistencies
- Add schema setup, automated tests, and more complete onboarding instructions
- Evaluate integrating the MCP prototype with the main agent
- Refine the user experience and prepare the app for deployment

## Why I built this

This is a learning and portfolio project focused on **building practical AI applications**, including multimodal inference, structured outputs, tool orchestration, third-party APIs, authentication, and data persistence. I am publishing the work in progress to show the architecture and implementation as it evolves.
