const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 3000;

mongoose.connect("mongodb://localhost:27017/task2")
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log("MongoDB connection error:", err));

const user_router = require("./routes/userRoute");
app.use("/user", user_router);

app.listen(3000, () => {
    console.log(`Server running on port 3000`);
});

