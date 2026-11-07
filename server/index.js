import express from "express";
import "dotenv/config";
import cors from "cors";


import chatRoutes from "./routes/chatRoutes.js";

const app = express()
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/chat", chatRoutes);

app.get("/", (req, res) => {
  res.send("Portfolio API is running!");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});