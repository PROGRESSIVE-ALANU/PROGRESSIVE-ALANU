const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    link: { type: String, required: true },
    votes: { type: Number, default: 0 },
    tags: [{ type: String }] // NEW: array of tags
}, { timestamps: true });

module.exports = mongoose.model("Resource", resourceSchema);
