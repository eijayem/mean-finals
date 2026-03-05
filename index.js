const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
const multer = require("multer");

const app = express();
app.use(cors());

const CONNECTION_STRING = "mongodb://localhost:27017";
const DATABASENAME = "MyDb";
let database;

async function start() {
  try {
    const client = new MongoClient(CONNECTION_STRING);
    await client.connect();
    database = client.db(DATABASENAME);
    console.log("Connected to MongoDB");
    app.listen(5038, () => console.log("Server running on http://localhost:5038"));
  } catch (error) {
    console.error("Connection failed:", error);
    process.exit(1);
  }
}
start();

// READ & SEARCH: Fetches all books or filters by title query
app.get("/api/books/GetBooks", async (req, res) => {
  const query = req.query.title ? { title: { $regex: req.query.title, $options: "i" } } : {};
  const result = await database.collection("Books").find(query).toArray();
  res.send(result);
});

// ADD: Creates a new document
app.post("/api/books/AddBook", multer().none(), async (req, res) => {
  const numOfDocs = await database.collection("Books").countDocuments();
  await database.collection("Books").insertOne({
    id: String(numOfDocs + 1),
    title: req.body.title,
    author: req.body.author,
    year: req.body.year,
    price: Number(req.body.price) || 0,
    desc: req.body.description
  });
  res.json("Added Successfully");
});

// UPDATE: Modifies an existing document by its ID
app.put("/api/books/UpdateBook", multer().none(), async (req, res) => {
  await database.collection("Books").updateOne(
    { id: req.body.id },
    {
      $set: {
        title: req.body.title,
        author: req.body.author,
        year: req.body.year,
        price: Number(req.body.price) || 0,
        desc: req.body.description
      }
    }
  );
  res.json("Updated Successfully");
});

// DELETE: Removes a document
app.delete("/api/books/DeleteBook", async (req, res) => {
  await database.collection("Books").deleteOne({ id: req.query.id });
  res.json("Deleted Successfully");
});