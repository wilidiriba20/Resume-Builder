import ai from "../configs/ai.js";
import Resume from "../models/resume.js";


//controller for enhancing a resumes professional summary
// post:/api/ai/enhance=pro-sum

export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;
        if (!userContent) {
            return res.status(400).json({
                message: "missing required fields",
            });
        }
        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing .your task is to enhance the professional summary of a resume .the summary should be 1-2 sentence also highlighting key  skills, experience, and career objectives.make it compelling and ATS- friendly.and only return the texxt no option or amything else.",
                },
                { role: "user", content: userContent },
            ],
        });


        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};


//controller for enchancing a resume's job desciription
// post:/api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;
        if (!userContent) {
            return res.status(400).json({
                message: "missing required fields",
            });
        }
        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing .your task is to enhance the job description of a resume .the job description should be 1-2 sentence also highlighting key responsibilities and achievements.make it compelling and ATS- friendly.use action verbs and qualifiable results where possible .make it ATS- freandly.and only return text no options or anything else.",
                },
                { role: "user", content: userContent },
            ],
        });


        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        return res.status(400).json({
            message: error.message,
        });
    }
};

//controller for uploading aresume to the database
//post:/api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;
        if (!resumeText) {
            return res.status(400).json({
                message: "missing required fields"
            });
        }
        const systemPrompt = "you are an expert AI agent to extract data from resume.";
        const userPrompt = `Extract data from this resume: ${resumeText}
        
        provide data in the following JSON format with no aditinal text before and after it:
        {
                title: { type: String, default: "untitled Resume" },
                public: { type: Boolean, default: false },
                template: { type: String, default: "classic" },
                accent_color: { type: String, default: "#000000" },
                professional_summary: { type: String, default: "" },
                skills: [{ type: String }],
                personal_info: {
                    image: { type: String, default: "" },
                    full_name: { type: String, default: "" },
                    profession: { type: String, default: "" },
                    email: { type: String, default: "" },
                    phone: { type: String, default: "" },
                    location: { type: String, default: "" },
                    website: { type: String, default: "" }, 
                },
                experiences: [
                    {
                        company: { type: String, default: "" },
                        position: { type: String, default: "" },
                        start_date: { type: String, default: "" },
                        end_date: { type: String, default: "" },
                        description: { type: String, default: "" },
                        is_current: { type: Boolean, default: false },
                    }
                ],
                projects: [
                    {
                        name: { type: String, default: "" },
                        type: { type: String, default: "" },
                        description: { type: String, default: "" },
                    }],
                education: [
                    {
                        institution: { type: String, default: "" }, 
                        degree: { type: String, default: "" },
                        field: { type: String, default: "" },
                        graduation_date: { type: String, default: "" },
                        gpa: { type: String, default: "" },
    }],}      
        `;
        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content: systemPrompt,
                },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: "json_object" }
        });


        const enhancedData = response.choices[0].message.content;
        const parsedData = JSON.parse(enhancedData);
        const newResume = await Resume.create({
            userId,
            title,
            ...parsedData
        })
        return res.status(200).json({
    resumeId: newResume._id
});
    } catch (error) {
        console.error("UPLOAD RESUME ERROR:", error);

    return res.status(400).json({
        message: error.message,
    });
    }
};