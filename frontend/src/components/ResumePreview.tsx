'use client';

import { useState } from 'react';
import { ResumeData, SectionKey, SECTIONS } from '@/type';
import { generateResume, improveSection } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertCircle, Download, RefreshCw, Sparkles } from 'lucide-react';

interface ResumePreviewProps {
  resumeData: ResumeData;
  onResumeDataUpdate?: (data: Partial<ResumeData>) => void;
}

export default function ResumePreview({ resumeData, onResumeDataUpdate }: ResumePreviewProps) {
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showImproveDialog, setShowImproveDialog] = useState(false);
  const [isImproving, setIsImproving] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateResume(resumeData);
      setGeneratedHtml(result.html);
    } catch {
      setError('Failed to generate resume. Make sure the backend is running.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resumeData.personalInfo?.fullName?.replace(/\s+/g, '_') || 'resume'}_resume.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImproveSection = async (section: SectionKey) => {
    setIsImproving(true);
    try {
      const sectionData = resumeData[section];
      const result = await improveSection(section, sectionData);
      
      if (onResumeDataUpdate) {
        onResumeDataUpdate({ [section]: result[section] });
      }
      
      setShowImproveDialog(false);
      setError(null);
    } catch (err) {
      setError('Failed to improve section. Please try again.');
    } finally {
      setIsImproving(false);
    }
  };

  const hasData = resumeData.personalInfo?.fullName || resumeData.experience?.length > 0 || resumeData.skills?.length > 0;

  return (
    <div className={`flex flex-col w-full h-full ${generatedHtml ? 'items-start overflow-y-auto' : 'items-center justify-center'} p-8 gap-5`}>
      {!generatedHtml ? (
        <div className="text-center max-w-md mx-auto">
          <div className="text-6xl mb-4 opacity-75">
            📄
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Generate Your Resume
          </h2>
          <p className="text-sm text-muted-foreground mb-7 leading-relaxed">
            {hasData
              ? 'Your resume data is ready. Click below to generate a polished, professional resume using AI.'
              : 'Complete at least the personal info and one other section to generate your resume.'}
          </p>

          {/* Data summary */}
          <Card className="p-4 mb-6 text-left bg-card">
            <div className="text-xs text-muted-foreground mb-3 font-semibold uppercase tracking-wider">
              Resume Data Summary
            </div>
            <div className="space-y-2">
              {[
                { label: 'Personal Info', filled: !!resumeData.personalInfo?.fullName },
                { label: 'Skills', filled: resumeData.skills?.length > 0, count: resumeData.skills?.length },
                { label: 'Education', filled: resumeData.education?.length > 0, count: resumeData.education?.length },
                { label: 'Projects', filled: resumeData.projects?.length > 0, count: resumeData.projects?.length },
                { label: 'Experience', filled: resumeData.experience?.length > 0, count: resumeData.experience?.length },
                { label: 'Certifications', filled: resumeData.certifications?.length > 0, count: resumeData.certifications?.length },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between items-center py-1.5 border-b border-border last:border-b-0"
                >
                  <span className="text-sm text-foreground">{item.label}</span>
                  <span className={`text-xs ${item.filled ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                    {item.filled ? `✓ ${item.count ? `(${item.count})` : 'Added'}` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive text-destructive text-sm mb-4 flex gap-2">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || !hasData}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-current animate-pulse mr-2" />
                Generating...
              </>
            ) : (
              <>✨ Generate Resume with AI</>
            )}
          </Button>
        </div>
      ) : (
        <div className="w-full max-w-4xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-foreground">
              ✅ Resume Generated!
            </h3>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowImproveDialog(true)}
                variant="outline"
                size="sm"
              >
                <Sparkles size={16} className="mr-2" />
                Improve Section
              </Button>
              <Button
                onClick={() => setGeneratedHtml(null)}
                variant="outline"
                size="sm"
              >
                <RefreshCw size={16} className="mr-2" />
                Regenerate
              </Button>
              <Button
                onClick={handleDownload}
                size="sm"
              >
                <Download size={16} className="mr-2" />
                Download HTML
              </Button>
            </div>
          </div>
          <div className="border border-border rounded-xl overflow-hidden bg-white dark:bg-slate-950 h-[600px]">
            <iframe
              srcDoc={generatedHtml}
              className="w-full h-full border-none"
              title="Resume Preview"
            />
          </div>

          {/* Improve Section Dialog */}
          <Dialog open={showImproveDialog} onOpenChange={setShowImproveDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Improve Resume Section</DialogTitle>
                <DialogDescription>
                  Select a section to improve using AI. Your content will be enhanced with better wording and formatting.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2">
                {SECTIONS.map((section) => (
                  <Button
                    key={section.key}
                    onClick={() => handleImproveSection(section.key as SectionKey)}
                    disabled={isImproving}
                    variant="outline"
                    className="justify-start"
                  >
                    <span className="mr-2">{section.icon}</span>
                    {section.label}
                  </Button>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  );
}