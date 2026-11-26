import express from "express";
import { generateOutfit, testSearchClothing } from "../controllers/outfitController.js";

const router = express.Router();

router.post("/test-search", testSearchClothing);
router.post("/generate", generateOutfit)

export default router;
