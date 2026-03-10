import { ResumeData, ChatMessage } from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export async function sendChatMessage(
  messages: ChatMessage[],
  resumeData: ResumeData,
  currentSection: string
) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      resumeData,
      currentSection,
    }),
  });
  if (!res.ok) throw new Error('Chat request failed');
  return res.json() as Promise<{
    message: string;
    updatedResumeData?: Partial<ResumeData> | null;
    suggestedSection?: string | null;
  }>;
}

export async function generateResume(resumeData: ResumeData) {
  const res = await fetch(`${API_BASE}/resume/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resumeData),
  });
  if (!res.ok) throw new Error('Resume generation failed');
  return res.json() as Promise<{ html: string }>;
}

export async function improveSection(section: string, content: unknown) {
  const res = await fetch(`${API_BASE}/resume/improve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ section, content }),
  });
  if (!res.ok) throw new Error('Improvement failed');
  return res.json();
}