import express from "express";
import { testSearchClothing } from "../controllers/outfitController.js";

const router = express.Router();

router.post("/test-search", testSearchClothing);

export default router;
