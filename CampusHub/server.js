const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Resource = require("./models/Resource");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected successfully"))
.catch(err => console.error(err));

// GET all resources
app.get("/api/resources", async (req, res) => {
    const resources = await Resource.find().sort({ votes: -1 });
    res.json(resources);
});

// POST new resource
app.post("/api/resources", async (req, res) => {
    try {
        const { title, category, description, link, tags } = req.body;
        const resource = new Resource({ title, category, description, link, tags });
        await resource.save();
        res.status(201).json(resource);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// UPVOTE a resource
app.put("/api/resources/:id/vote", async (req, res) => {
    try {
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            { $inc: { votes: 1 } },
            { new: true }
        );
        res.json(resource);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
