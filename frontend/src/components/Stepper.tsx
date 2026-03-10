'use client';

import { SectionKey, SECTIONS, ResumeData } from '@/type';

interface StepperProps {
  currentSection: SectionKey;
  completedSections: Set<SectionKey>;
  onSectionChange: (section: SectionKey) => void;
  resumeData: ResumeData;
}

function getSectionCompletion(section: SectionKey, resumeData: ResumeData): number {
  switch (section) {
    case 'personalInfo': {
      const info = resumeData.personalInfo;
      const required = ['fullName', 'email', 'phone', 'location'] as const;
      const filled = required.filter((k) => info[k]).length;
      return Math.round((filled / required.length) * 100);
    }
    case 'skills':
      return resumeData.skills.length > 0 ? 100 : 0;
    case 'education':
      return resumeData.education.length > 0 ? 100 : 0;
    case 'projects':
      return resumeData.projects.length > 0 ? 100 : 0;
    case 'experience':
      return resumeData.experience.length > 0 ? 100 : 0;
    case 'certifications':
      return resumeData.certifications.length > 0 ? 100 : 0;
    default:
      return 0;
  }
}

export default function Stepper({ currentSection, onSectionChange, resumeData }: StepperProps) {
  return (
    <aside className="w-56 border-r border-border bg-card p-7 flex flex-col gap-1">
      <div className="mb-6 pl-2">
        <div className="text-lg font-bold text-primary tracking-tight">
          Resume Forge
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          AI-Powered Builder
        </div>
      </div>

      {SECTIONS?.map((section, idx:number) => {
        const isActive = currentSection === section.key;
        const completion = getSectionCompletion(section.key, resumeData);
        const isDone = completion === 100;

        return (
          <button
            key={section.key}
            onClick={() => onSectionChange(section.key)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left ${
              isActive
                ? 'bg-primary/10 border-l-2 border-primary'
                : 'hover:bg-card-foreground/5'
            }`}
          >
            {/* Step number / check */}
            <div
              className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : isDone
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-600 border border-green-600/30'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {isDone && !isActive ? '✓' : idx + 1}
            </div>

            <div className="flex-1 min-w-0">
              <div
                className={`text-sm font-medium truncate ${
                  isActive
                    ? 'text-primary'
                    : isDone
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                {section.label}
              </div>
              {completion > 0 && completion < 100 && (
                <div className="mt-1.5 h-0.5 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-400"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              )}
            </div>
          </button>
        );
      })}
    </aside>
  );
}
