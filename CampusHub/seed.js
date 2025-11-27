require("dotenv").config();
const mongoose = require("mongoose");
const Resource = require("./models/Resource");

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for seeding...");

        const data = [
            { title: "Library", category: "Academic", description: "Main campus library", link: "https://library.nd.edu" },
            { title: "Coding Club", category: "Club", description: "Student coding community", link: "https://csclub.nd.edu" }
        ];

        await Resource.insertMany(data);
        console.log("Test data added successfully!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Error seeding database:", err);
    }
}

seed();
