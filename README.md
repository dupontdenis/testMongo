# Express + MongoDB Local Example

A minimal Express.js API that connects to a local MongoDB instance with simple CRUD operations for items.

## Features

- Express.js REST API
- MongoDB connection with native driver
- Health check endpoint
- Simple CRUD for items collection
- Graceful handling when MongoDB is unavailable
- CORS enabled
- Request logging with Morgan

## Prerequisites

- **Windows 10/11**
- **Node.js 18+** with npm
- **MongoDB Community Server** installed and running locally
- **mongosh** (MongoDB Shell) for manual testing (optional)

## Setup and Run

### 1. Install dependencies

First, make sure you have a `.gitignore` file to avoid committing `node_modules` and sensitive files:

```bash
echo "node_modules/\n.env\nnpm-debug.log*" > .gitignore
```

Then install dependencies:

```bash
npm install
```

### 2. Configure environment (optional)

```bash
cp .env.example .env
```

Default values:

- `MONGODB_URI=mongodb://localhost:27017`
- `DB_NAME=testdb`
- `PORT=3000`

### 3. Start MongoDB service

```bash
sc.exe start MongoDB
```

### 4. Run the server

```bash
npm start
```

You should see:

```
Connected to MongoDB at mongodb://localhost:27017, db=testdb
API listening on http://localhost:3000
```

**Note:** The API will start even if MongoDB is not connected. Database-dependent endpoints will return `503` until MongoDB is available.

## API Endpoints

### `GET /`

Basic info about the API.

**Response:**

```json
{
  "name": "test-mongo-express",
  "status": "ok"
}
```

### `GET /health`

Health check for the API and database connection.

**Response (MongoDB connected):**

```json
{
  "app": "ok",
  "db": "ok",
  "details": { "ok": 1 }
}
```

**Response (MongoDB not connected):**

```json
{
  "app": "ok",
  "db": "not-connected"
}
```

### `GET /items`

List the last 100 items from the database.

**Response:**

```json
[
  {
    "_id": "673638a1234567890abcdef0",
    "name": "SUPERDUPONT",
    "createdAt": "2025-11-02T10:30:00.000Z"
  }
]
```

**Error (DB not connected):**

```json
{
  "error": "DB not connected"
}
```

### `POST /items`

Create a new item.

**Request body:**

```json
{
  "name": "hello"
}
```

**Response (201 Created):**

```json
{
  "_id": "673638a1234567890abcdef1",
  "name": "hello",
  "createdAt": "2025-11-02T10:35:00.000Z"
}
```

**Error (validation):**

```json
{
  "error": "name is required (string)"
}
```

## Testing with curl

```bash
# Health check
curl http://localhost:3000/health

# Create an item
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"hello\"}"

# List items
curl http://localhost:3000/items
```

## Testing with mongosh

```bash
# Connect to the database
mongosh mongodb://localhost:27017/testdb

# List all items
db.items.find().pretty()

# Insert an item manually
db.items.insertOne({ name: "test", createdAt: new Date() })

# Count items
db.items.countDocuments()

# Delete all items
db.items.deleteMany({})
```

## Project Structure

```
testMongo/
├── src/
│   ├── index.js           # Express server & startup
│   ├── db.js              # MongoDB connection helpers
│   └── routes/
│       └── items.js       # Items CRUD routes
├── package.json           # Dependencies & scripts
├── .env.example           # Example environment config
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## Troubleshooting

### MongoDB service won't start

- Check if port 27017 is already in use: `netstat -ano | grep 27017`
- Check MongoDB logs: `C:\Program Files\MongoDB\Server\8.2\log\mongod.log`
- Verify data directory exists: `C:\Program Files\MongoDB\Server\8.2\data`

### mongosh not found

- Verify installation: `where mongosh` (PowerShell) or `which mongosh` (Bash)
- Add to PATH (see "Configure mongosh PATH" above)
- Restart your terminal after modifying PATH

### API can't connect to MongoDB

- Verify MongoDB service is running: `sc.exe query MongoDB`
- Check connection string in `.env` or defaults
- Test direct connection: `mongosh --eval "db.runCommand({ ping: 1 })"`

### Port 3000 already in use

- Change port in `.env`: `PORT=3001`
- Or kill the process using port 3000

## Development

Run with auto-reload (requires nodemon):

```bash
npm run dev
```

## Test CORS with a Frontend

To test CORS, you can simply clone and run the ready-to-use frontend:

```bash
git clone https://github.com/dupontdenis/TESTCORSMONGO.git
cd TESTCORSMONGO
# Serve with any static server (e.g. Python, Node.js, PHP)
python -m http.server 8080
# or
npx http-server -p 8080
```

Or open directly in your browser:

[https://dupontdenis.github.io/TESTCORSMONGO/](https://dupontdenis.github.io/TESTCORSMONGO/)

This frontend will connect to your Express API on `http://localhost:3000` and let you test CORS instantly.

### 2. Start a second HTTP server

In a **new terminal**, start a simple HTTP server on a different port (e.g., 8080):

**Using Python:**

```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

**Using Node.js (http-server):**

```bash
# Install globally (once)
npm install -g http-server

# Run
http-server -p 8080
```

**Using PHP:**

```bash
php -S localhost:8080
```

### 3. Test CORS

1. Keep your Express API running on `http://localhost:3000`
2. Open `http://localhost:8080` in your browser
3. Click "Load Items", "Create Random Item", "Check Health"

**If CORS is working:** ✅ You'll see the items and can create new ones  
**If CORS is disabled:** ❌ Browser console shows: `blocked by CORS policy`

This demonstrates why the `cors` middleware is necessary for frontend-backend communication across different ports/domains!

## License

MIT
