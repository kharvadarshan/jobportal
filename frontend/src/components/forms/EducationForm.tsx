'use client';

import { useState } from 'react';
import { Education } from '@/type';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

interface EducationFormProps {
  data: Education[];
  onChange: (data: Education[]) => void;
}

export default function EducationForm({ data, onChange }: EducationFormProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      gpa: '',
      achievements: [],
    };
    onChange([...data, newEdu]);
    setExpandedId(newEdu.id);
  };

  const removeEducation = (id: string) => {
    onChange(data.filter((edu) => edu.id !== id));
  };

  const updateEducation = (id: string, updates: Partial<Education>) => {
    onChange(
      data.map((edu) =>
        edu.id === id ? { ...edu, ...updates } : edu
      )
    );
  };

  const addAchievement = (id: string) => {
    const edu = data.find((e) => e.id === id);
    if (edu) {
      const achievements = edu.achievements || [];
      updateEducation(id, {
        achievements: [...achievements, ''],
      });
    }
  };

  const removeAchievement = (id: string, idx: number) => {
    const edu = data.find((e) => e.id === id);
    if (edu?.achievements) {
      updateEducation(id, {
        achievements: edu.achievements.filter((_, i) => i !== idx),
      });
    }
  };

  const updateAchievement = (id: string, idx: number, value: string) => {
    const edu = data.find((e) => e.id === id);
    if (edu?.achievements) {
      const updated = [...edu.achievements];
      updated[idx] = value;
      updateEducation(id, { achievements: updated });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Education
        </h2>
        <p className="text-sm text-muted-foreground">
          Add your degrees, certifications, and academic achievements.
        </p>
      </div>

      <div className="space-y-4">
        {data.map((edu) => (
          <div
            key={edu.id}
            className="border border-border rounded-lg bg-card p-4"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === edu.id ? null : edu.id)
                  }
                  className="w-full text-left"
                >
                  <div className="font-semibold text-foreground">
                    {edu.degree && edu.field
                      ? `${edu.degree} in ${edu.field}`
                      : 'New Education'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {edu.institution || 'Institution'}
                  </div>
                </button>
              </div>
              <button
                onClick={() => removeEducation(edu.id)}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {expandedId === edu.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`institution-${edu.id}`} className="font-semibold">
                      Institution <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`institution-${edu.id}`}
                      value={edu.institution}
                      onChange={(e) =>
                        updateEducation(edu.id, {
                          institution: e.target.value,
                        })
                      }
                      placeholder="e.g., Stanford University"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`degree-${edu.id}`} className="font-semibold">
                      Degree <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`degree-${edu.id}`}
                      value={edu.degree}
                      onChange={(e) =>
                        updateEducation(edu.id, { degree: e.target.value })
                      }
                      placeholder="e.g., Bachelor of Science"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`field-${edu.id}`} className="font-semibold">
                      Field of Study <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`field-${edu.id}`}
                      value={edu.field}
                      onChange={(e) =>
                        updateEducation(edu.id, { field: e.target.value })
                      }
                      placeholder="e.g., Computer Science"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`startDate-${edu.id}`} className="font-semibold">
                      Start Date
                    </Label>
                    <Input
                      id={`startDate-${edu.id}`}
                      type="month"
                      value={edu.startDate}
                      onChange={(e) =>
                        updateEducation(edu.id, { startDate: e.target.value })
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`endDate-${edu.id}`} className="font-semibold">
                      End Date
                    </Label>
                    <Input
                      id={`endDate-${edu.id}`}
                      type="month"
                      value={edu.endDate}
                      onChange={(e) =>
                        updateEducation(edu.id, { endDate: e.target.value })
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`gpa-${edu.id}`} className="font-semibold">
                      GPA (Optional)
                    </Label>
                    <Input
                      id={`gpa-${edu.id}`}
                      value={edu.gpa || ''}
                      onChange={(e) =>
                        updateEducation(edu.id, { gpa: e.target.value })
                      }
                      placeholder="e.g., 3.8"
                      className="h-10"
                    />
                  </div>
                </div>

                {/* Achievements */}
                <div className="space-y-3">
                  <Label className="font-semibold">Key Achievements</Label>
                  <div className="space-y-2">
                    {(edu.achievements || []).map((achievement, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          value={achievement}
                          onChange={(e) =>
                            updateAchievement(edu.id, idx, e.target.value)
                          }
                          placeholder="Add achievement..."
                          className="flex-1 h-9"
                        />
                        <Button
                          onClick={() => removeAchievement(edu.id, idx)}
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={() => addAchievement(edu.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Achievement
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}

        {data.length === 0 && (
          <div className="text-center py-10 px-4 text-muted-foreground border border-dashed border-border rounded-lg">
            No education entries yet. Click add below to get started.
          </div>
        )}
      </div>

      <Button onClick={addEducation} className="w-full">
        <Plus size={18} className="mr-2" />
        Add Education
      </Button>
    </div>
  );
}
