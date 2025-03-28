const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { getFirestore } = require("firebase-admin/firestore");
const express = require("express");
const cors = require("cors");

const DATABASE_ID = "sp25-cit41200-rutledge-book-database-midterm";

admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: process.env.GCLOUD_PROJECT
});


const db = getFirestore(admin.app());
db.settings({ databaseId: DATABASE_ID });

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Define a route for the root URL
const path = require('path');

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname)));


app.get("/getBooks", async (req, res) => {
    try {
        const snapshot = await db.collection("books").get();
        const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.status(200).json(books);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});


app.post("/addBook", async (req, res) => {
    try {
        const { title, price, genre, imageUrl } = req.body;

        if (!title || !price || !genre || !imageUrl) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const newBook = { title, price, genre, imageUrl };
        const docRef = await db.collection("books").add(newBook);

        res.status(201).json({ id: docRef.id, message: "Book added!", ...newBook });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

app.put("/updateBook", async (req, res) => {
    try {
        const { id, title, price, genre, imageUrl } = req.body;

        if (!id || !title || !price || !genre || !imageUrl) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        await db.collection("books").doc(id).update({ title, price, genre, imageUrl });

        res.status(200).json({ message: "Book updated successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});


app.delete("/deleteBook", async (req, res) => {
    try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "Missing book ID" });

        const bookDoc = await db.collection("books").doc(id).get();
        if (!bookDoc.exists) return res.status(404).json({ error: "Book not found" });

        await db.collection("books").doc(id).delete();
        res.status(200).json({ message: "Book deleted successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

exports.api = functions.https.onRequest(app);
