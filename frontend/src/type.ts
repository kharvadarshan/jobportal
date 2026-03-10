import React,{ ReactNode } from "react"

export interface JobOptions{
    title: string,
    responsibilities:string,
    why: string
}

export interface SkillsToLearn {
    title: string,
    why: string,
    how: string
}

export interface SkillCategory {
    category:string,
    skills:SkillsToLearn[]
}

export interface LearningApproach{
    title:string,
    points:string[]
}

export interface CareerGuideResponse{
    summary:string,
    jobOptions: JobOptions[],
    skillsToLearn: SkillCategory[],
    learningApproach: LearningApproach
}

export interface ScoreBreakdown {
    formatting:{score: number; feedback:string};
    keywords:{score:number; feedback:string};
    structure:{score: number; feedback: string};
    readability:{score:number; feedback:string};
}

export interface Suggestion{
    category: string;
    issue: string;
    recommendation: string;
    priority: "high" | "medium" | "low";
}

export interface ResumeAnalysisResponse{
    atsScore: number;
    scoreBreakdown: ScoreBreakdown;
    suggestions: Suggestion[];
    strengths: string[];
    summary: string;
}


export interface User{
        user_id:number;
        name: string;
        email:string;
        phone_number:string;
        role:"jobseeker" | "recruiter";
        bio: string | null;
        resume:string | null;
        resume_public_id: string | null;
        profile_pic: string | null;
        profile_pic_public_id: string | null;
        skills:string[];
        subscription: string | null;
}

export interface AppContextType{
    user:User | null;
    loading:boolean;
    btnLoading: boolean;
    isAuth: boolean;
    setUser: React.Dispatch<React.SetStateAction<User|null>>;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
    logoutUser: ()=> Promise<void>;
    updateProfilePic: (formData:any)=>Promise<void>;
    updateResume: (formData:any)=>Promise<void>;
    updateUser: (name:string, phoneNumber:string, bio:string)=> Promise<void>;
    addSkill: (
        skill:string,
        setSkill : React.Dispatch<React.SetStateAction<string>>)=> Promise<void>;
    removeSkill: (
        skill:string)=> Promise<void>;
    applyJob: (job_id: number) => Promise<void>;
    applications: Application[];
    fetchApplications:()=>Promise<void>;
}

export interface AppProviderProps {
    children: ReactNode;
}


export interface AccountProps {
    user: User;
    isYourAccount:boolean;
}

export interface Job{
    job_id: number;
    title: string;
    description: string;
    salary: number | null;
    location: string | null;
    job_type: "Full-time" | "Part-time" | "Contract" | "Intership";
    openings: number;
    role: string;
    work_location: 'On-site' | 'Remote' | 'Hybrid';
    company_id: number;
    company_name: string;
    company_logo: string;
    posted_by_recruiter_id: number;
    created_at:string;
    is_active: boolean;
}

export interface Company {
    company_id: string;
    name:string;
    description:string;
    website:string;
    logo: string;
    logo_public_id:string;
    recruiter_id: number;
    created_at: string;
    jobs?: Job[];
}

type ApplicationStatus = 'Submitted' | 'Rejected' | 'Hired';

export interface Application {
    application_id: number;
    job_id: number;
    applicant_id: number;
    applicant_email: string;
    status: ApplicationStatus;
    resume: string;
    applied_at: string;
    subscribed: boolean;
    job_title: string;
    job_salary: string;
    job_location: string;
}



export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary?: string;
}

export interface Skill {
  category: string;
  items: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  achievements?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  highlights?: string[];
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  location?: string;
  highlights: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  link?: string;
}

export interface ResumeData {
  personalInfo: Partial<PersonalInfo>;
  skills: Skill[];
  education: Education[];
  projects: Project[];
  experience: Experience[];
  certifications: Certification[];
}

export type SectionKey = 'personalInfo' | 'skills' | 'education' | 'projects' | 'experience' | 'certifications';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const SECTIONS: { key: SectionKey; label: string; icon: string; description: string }[] = [
  { key: 'personalInfo', label: 'Personal Info', icon: '👤', description: 'Basic contact & summary' },
  { key: 'skills', label: 'Skills', icon: '⚡', description: 'Technical & soft skills' },
  { key: 'education', label: 'Education', icon: '🎓', description: 'Degrees & certificates' },
  { key: 'projects', label: 'Projects', icon: '🚀', description: 'Work & side projects' },
  { key: 'experience', label: 'Experience', icon: '💼', description: 'Work history' },
  { key: 'certifications', label: 'Certifications', icon: '🏆', description: 'Professional certs' },
];