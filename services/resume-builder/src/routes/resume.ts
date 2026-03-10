import { Router, Request, Response } from 'express';
import Groq from 'groq-sdk';
import { ResumeData } from '../type.js';
import dotenv from 'dotenv';

dotenv.config();

export const resumeRouter = Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY ,
});

resumeRouter.post('/generate', async (req: Request, res: Response) => {
  try {
    const resumeData: ResumeData = req.body;

    const prompt = `Generate a complete, professional resume in HTML format based on this data:
                    ${JSON.stringify(resumeData, null, 2)}
                    
                    Create a clean, ATS-friendly HTML resume with:
                    - Professional styling using inline CSS
                    - Clear sections for all provided data
                    - Action-oriented language
                    - Proper formatting for dates, bullets etc.
                    - A modern but print-friendly design
                    - Use a clean sans-serif font stack
                    
                    Return ONLY the complete HTML document, nothing else.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 4096,
    });

    const htmlContent = completion.choices[0]?.message?.content || '';
    res.json({ html: htmlContent });
  } catch (error) {
    console.error('Resume generation error:', error);
    res.status(500).json({ error: 'Failed to generate resume' });
  }
});

resumeRouter.post('/improve', async (req: Request, res: Response) => {
  try {
    const { section, content } = req.body;

    const prompt = `You are a professional resume writer. Improve this ${section} section content to be more impactful, ATS-friendly, and professional. Use strong action verbs and quantify achievements where possible.

                    Current content: ${JSON.stringify(content)}
                    
                    Return improved content in the same JSON structure, making it more compelling. Return ONLY a JSON object with the improved content.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    });

    const improved = JSON.parse(completion.choices[0]?.message?.content || '{}');
    res.json(improved);
  } catch (error) {
    console.error('Improve error:', error);
    res.status(500).json({ error: 'Failed to improve content' });
  }
});