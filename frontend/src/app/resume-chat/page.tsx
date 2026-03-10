'use client';

import { useState, useCallback } from 'react';
import { ResumeData, SectionKey, SECTIONS } from '@/type';
import Stepper from '@/components/Stepper';
import ChatAgent from '@/components/ChatAgent';
import PersonalInfoForm from '@/components/forms/PersonalInfoForm';
import SkillsForm from '@/components/forms/SkillsForm';
import EducationForm from '@/components/forms/EducationForm';
import ProjectsForm from '@/components/forms/ProjectsForm';
import ExperienceForm from '@/components/forms/ExperienceForm';
import CertificationsForm from '@/components/forms/CertificationsForm';
import ResumePreview from '@/components/ResumePreview';

const initialData: ResumeData = {
  personalInfo: {},
  skills: [],
  education: [],
  projects: [],
  experience: [],
certifications: [],
};

export default function Home() {
  const [currentSection, setCurrentSection] = useState<SectionKey>('personalInfo');
  const [completedSections, setCompletedSections] = useState<Set<SectionKey>>(new Set());
  const [resumeData, setResumeData] = useState<ResumeData>(initialData);
  const [showPreview, setShowPreview] = useState(false);

  const updateResumeData = useCallback((partial: Partial<ResumeData>) => {
    setResumeData((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(partial) as SectionKey[]) {
        const val = partial[key];
        if (val === undefined) continue;

        if (key === 'personalInfo' && typeof val === 'object' && !Array.isArray(val)) {
          next.personalInfo = { ...prev.personalInfo, ...(val as ResumeData['personalInfo']) };
        } else if (Array.isArray(val)) {
          (next as Record<string, unknown>)[key] = val;
        } else {
          (next as Record<string, unknown>)[key] = val;
        }
      }
      return next;
    });
  }, []);

  const markCompleted = (section: SectionKey) => {
    setCompletedSections((prev) => new Set([...prev, section]));
  };

  const goNext = () => {
    const idx = SECTIONS.findIndex((s) => s.key === currentSection);
    markCompleted(currentSection);
    if (idx < SECTIONS.length - 1) {
      setCurrentSection(SECTIONS[idx + 1].key);
    } else {
      setShowPreview(true);
    }
  };

  const goPrev = () => {
    const idx = SECTIONS.findIndex((s) => s.key === currentSection);
    if (showPreview) {
      setShowPreview(false);
    } else if (idx > 0) {
      setCurrentSection(SECTIONS[idx - 1].key);
    }
  };

  const renderForm = () => {
    if (showPreview) return <ResumePreview resumeData={resumeData} onResumeDataUpdate={updateResumeData} />;

    switch (currentSection) {
      case 'personalInfo':
        return (
          <PersonalInfoForm
            data={resumeData.personalInfo}
            onChange={(d) => updateResumeData({ personalInfo: d })}
          />
        );
      case 'skills':
        return (
          <SkillsForm
            data={resumeData.skills}
            onChange={(d) => updateResumeData({ skills: d })}
          />
        );
      case 'education':
        return (
          <EducationForm
            data={resumeData.education}
            onChange={(d) => updateResumeData({ education: d })}
          />
        );
      case 'projects':
        return (
          <ProjectsForm
            data={resumeData.projects}
            onChange={(d) => updateResumeData({ projects: d })}
          />
        );
      case 'experience':
        return (
          <ExperienceForm
            data={resumeData.experience}
            onChange={(d) => updateResumeData({ experience: d })}
          />
        );
      case 'certifications':
        return (
          <CertificationsForm
            data={resumeData.certifications}
            onChange={(d) => updateResumeData({ certifications: d })}
          />
        );
    }
  };

  const currentIdx = SECTIONS.findIndex((s) => s.key === currentSection);
  const isLast = currentIdx === SECTIONS.length - 1;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Left: Stepper */}
      <Stepper
        currentSection={currentSection}
        completedSections={completedSections}
        onSectionChange={(s) => { setShowPreview(false); setCurrentSection(s); }}
        resumeData={resumeData}
      />

      {/* Center: Form area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-8 py-4 border-b border-border bg-card flex items-center justify-between">
          <div>
            {!showPreview && (
              <>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Step {currentIdx + 1} of {SECTIONS.length}
                </div>
                <div className="text-base font-semibold text-foreground mt-1">
                  {SECTIONS[currentIdx]?.icon} {SECTIONS[currentIdx]?.label}
                </div>
              </>
            )}
            {showPreview && (
              <div className="text-base font-semibold text-foreground">
                🎉 Generate Resume
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="flex-1 mx-8">
            <div className="h-1 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-400"
                style={{
                  width: showPreview ? '100%' : `${((currentIdx + 1) / SECTIONS.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={goPrev} 
              className="px-4 py-2 text-sm font-medium text-foreground hover:bg-accent rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={currentIdx === 0 && !showPreview}
            >
              ← Back
            </button>
            {!showPreview && (
              <button 
                onClick={goNext} 
                className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors"
              >
                {isLast ? 'Generate Resume →' : 'Next →'}
              </button>
            )}
          </div>
        </div>

        {/* Form content */}
        <div className={`flex-1 overflow-y-auto ${showPreview ? '' : 'p-9'}`}>
          {renderForm()}
        </div>
      </main>

      {/* Right: Chat Agent */}
      {!showPreview && (
        <ChatAgent
          resumeData={resumeData}
          currentSection={currentSection}
          onResumeDataUpdate={updateResumeData}
          onSectionSuggest={(s) => setCurrentSection(s)}
        />
      )}
    </div>
  );
}