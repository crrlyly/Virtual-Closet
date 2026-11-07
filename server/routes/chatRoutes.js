import express from "express";
import { getClothingInfo } from "../controllers/chatController.js";

const router = express.Router()

router.post("/", getClothingInfo)

export default router;