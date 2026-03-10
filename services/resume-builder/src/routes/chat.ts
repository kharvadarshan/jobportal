import { Router, Request, Response } from 'express';
import Groq from 'groq-sdk';
import { ChatRequest, ResumeData } from '../type.js';
import dotenv from 'dotenv';

dotenv.config();

export const chatRouter = Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert resume builder assistant. Your job is to help users build a professional resume by asking targeted questions and extracting information through friendly conversation.

You have access to the current resume data and the section being worked on. Your goals:
1. Ask specific, helpful questions to gather resume information
2. When user provides info, extract it and return structured JSON updates
3. Be conversational, encouraging, and professional
4. Guide users to provide impactful, ATS-friendly content
5. Suggest improvements like adding metrics, action verbs, etc.

IMPORTANT: Always respond with a JSON object in this exact format:
{
  "message": "Your conversational response to the user",
  "updatedResumeData": { /* only include fields that were updated, or null if nothing to update */ },
  "suggestedSection": "personalInfo|skills|education|projects|experience|certifications|null"
}

Section guidelines:
- personalInfo: Collect name, email, phone, location, linkedin, github, website, summary
- skills: Collect skill categories and specific skills (e.g., "Programming Languages: Python, JavaScript")
- education: Collect institution, degree, field, dates, GPA, achievements
- projects: Collect project name, description, technologies used, links, key highlights
- experience: Collect company, position, dates, location, bullet point achievements
- certifications: Collect cert name, issuer, date, credential ID

Always use action verbs and quantifiable metrics when helping craft bullet points.
Be encouraging and help users understand what makes a strong resume entry.`;

chatRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { messages, resumeData, currentSection }: ChatRequest = req.body;

    const contextMessage = `Current resume data: ${JSON.stringify(resumeData, null, 2)}
Current section being worked on: ${currentSection}`;

    const groqMessages = [
      {
        role: 'user' as const,
        content: contextMessage,
      },
      {
        role: 'assistant' as const,
        content: JSON.stringify({
          message: "I have the current resume context. I'm ready to help!",
          updatedResumeData: null,
          suggestedSection: null,
        }),
      },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.role === 'assistant' ? m.content : m.content,
      })),
    ];

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...groqMessages,
      ],
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    });

    const rawContent = completion.choices[0]?.message?.content || '{}';
    
    let parsed: {
      message: string;
      updatedResumeData?: ResumeData | null;
      suggestedSection?: string | null;
    };

    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = {
        message: rawContent,
        updatedResumeData: null,
        suggestedSection: null,
      };
    }

    res.json({
      message: parsed.message || 'How can I help you with your resume?',
      updatedResumeData: parsed.updatedResumeData || null,
      suggestedSection: parsed.suggestedSection || null,
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});