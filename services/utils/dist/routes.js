"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cloudinary_1 = __importDefault(require("cloudinary"));
const generative_ai_1 = require("@google/generative-ai");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const router = express_1.default.Router();
const ai = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY);
router.post("/upload", async (req, res) => {
    try {
        const { buffer, public_id } = req.body;
        if (public_id) {
            await cloudinary_1.default.v2.uploader.destroy(public_id);
        }
        const cloud = await cloudinary_1.default.v2.uploader.upload(buffer);
        res.json({
            url: cloud.secure_url,
            public_id: cloud.public_id
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
router.post("/career", async (req, res) => {
    try {
        const { skills } = req.body;
        if (!skills) {
            return res.status(400).json({
                message: "Skills Required."
            });
        }
        const prompt = `
                 Based on the following skills: ${skills}.
                 Please act as a career advisor and generate a career path suggestion.
                 Your entire response must be in a valid JSON format. Do not include any text or markdown
                 formatting outside of the JSON structure.
                 The JSON object should have the following structure:
                 {
                  "summary": "A brief, encouraging summary of the user's skill set and their general job
                 title.",
                  "jobOptions": [
                  {
                 "title": "The name of the job role.",
                 "responsibilities": "A description of what the user would do in this role.",
                 "why": "An explanation of why this role is a good fit for their skills."
                  }
                  ],
                  "skillsToLearn": [
                  {
                 "category": "A general category for skill improvement (e.g., 'Deepen Your Existing Stack
                 Mastery', 'DevOps & Cloud').",
                 "skills": [
                  {
                  "title": "The name of the skill to learn.",
                  "why": "Why learning this skill is important.",
                  "how": "Specific examples of how to learn or apply this skill."
                  }
                 ]
                 }
                 ],
                 "learningApproach": {
                "title": "How to Approach Learning",
                "points": ["A bullet point list of actionable advice for learning."]
                 }
                }
                 `;
        const model = ai.getGenerativeModel({ model: "gemini-1.5-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response();
        const text = response.text();
        let jsonResponse;
        jsonResponse = JSON.parse(rawText);
        res.json(jsonResponse);
    }
    catch (error) {
        console.log(error);
    }
});
exports.default = router;
