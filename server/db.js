const { MongoClient } = require("mongodb");
const uri = "mongodb://localhost:27017"; // local MongoDB
const client = new MongoClient(uri);

let db; // will hold database instance

async function connectDB() {
  try {
    await client.connect();
    console.log("Connected to MongoDB!");
    db = client.db("poker"); // <- database name
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

// Get a specific collection
function getCollection(name) {
  if (!db) throw new Error("Database not connected");
  return db.collection(name);
}

// Get raw DB instance
function getDB() {
  if (!db) throw new Error("Database not connected");
  return db;
}

module.exports = { connectDB, getCollection, getDB };