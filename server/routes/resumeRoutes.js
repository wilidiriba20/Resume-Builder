import express from "express";
import protect from "../middlewares/authMiddleware.js";
import {
    createResume,
    updateResume,
    deleteResume,
    getResumeById,
    getPublicResumeById
} from "../controllers/resumeController.js";import upload from "../configs/multer.js";


const resumeRoutes = express.Router();

resumeRoutes.post("/create",protect, createResume);
resumeRoutes.put("/update",protect,upload.single('image'), updateResume);
resumeRoutes.delete("/delete/:resumeId", protect, deleteResume);
resumeRoutes.get("/get/:resumeId", protect, getResumeById);
resumeRoutes.get("/get/:resumeId/public", getPublicResumeById);
export default resumeRoutes;