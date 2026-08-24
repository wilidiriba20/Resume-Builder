import imagekit from "../configs/imagekit.js";
import Resume from "../models/resume.js";
import fs from "fs";

// ==========================================
// CREATE RESUME
// POST: /api/resumes/create
// ==========================================

export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.body;

        const newResume = await Resume.create({
            userId,
            title,
        });

        return res.status(201).json({
            message: "Resume created successfully",
            resume: newResume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// ==========================================
// DELETE RESUME
// DELETE: /api/resumes/delete/:resumeId
// ==========================================

export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const resume = await Resume.findOneAndDelete({
            userId,
            _id: resumeId,
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            message: "Resume deleted successfully",
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// ==========================================
// GET USER RESUME BY ID
// GET: /api/resumes/get/:resumeId
// ==========================================

export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        const resume = await Resume.findOne({
            userId,
            _id: resumeId,
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            resume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

// ==========================================
// GET PUBLIC RESUME BY ID
// GET: /api/resumes/get/:resumeId/public
// ==========================================

export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params;

        const resume = await Resume.findOne({
            _id: resumeId,
            public: true,
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            resume,
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

export const updateResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId, removeBackground } = req.body;
        let { resumeData } = req.body;

        // Convert JSON string into JavaScript object
        if (typeof resumeData === "string") {
            resumeData = JSON.parse(resumeData);
        }

        const image = req.file;

        console.log("=== UPDATE RESUME DEBUG ===");
        console.log("BODY:", req.body);
        console.log("FILE:", image);
        console.log("removeBackground:", removeBackground);
        console.log(
            "removeBackground type:",
            typeof removeBackground
        );

        // ==========================================
        // PROCESS IMAGE
        // ==========================================

        if (image) {
            const imageBufferData = fs.createReadStream(image.path);

            const shouldRemoveBackground =
                removeBackground === "yes" ||
                removeBackground === true ||
                removeBackground === "true";

            console.log(
                "REMOVE BACKGROUND:",
                shouldRemoveBackground
            );

            // ==========================================
            // UPLOAD ORIGINAL IMAGE
            // ==========================================

            const response = await imagekit.files.upload({
                file: imageBufferData,
                fileName: image.originalname,
                folder: "/user-resume",
            });

            console.log(
                "IMAGEKIT ORIGINAL URL:",
                response.url
            );

            // ==========================================
            // CREATE TRANSFORMED URL
            // ==========================================

            let imageUrl = response.url;

            if (shouldRemoveBackground) {
                // ImageKit background removal
                imageUrl = `${response.url}?tr=e-bgremove`;

                console.log(
                    "BACKGROUND REMOVAL ENABLED"
                );
            }

            console.log(
                "FINAL IMAGE URL:",
                imageUrl
            );

            // ==========================================
            // SAVE IMAGE URL
            // ==========================================

            if (!resumeData.personal_info) {
                resumeData.personal_info = {};
            }

            resumeData.personal_info.image = imageUrl;

            // ==========================================
            // DELETE TEMPORARY FILE
            // ==========================================

            fs.unlink(image.path, (error) => {
                if (error) {
                    console.error(
                        "Error deleting temporary image:",
                        error
                    );
                }
            });
        }

        // ==========================================
        // UPDATE RESUME
        // ==========================================

        const resume = await Resume.findOneAndUpdate(
            {
                userId,
                _id: resumeId,
            },
            {
                $set: resumeData,
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found",
            });
        }

        return res.status(200).json({
            message: "Resume updated successfully",
            resume,
        });

    } catch (error) {
        console.error(
            "UPDATE RESUME ERROR:",
            error
        );

        return res.status(400).json({
            message: error.message,
        });
    }
};