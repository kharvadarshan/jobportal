'use client';

import { useState } from 'react';
import { Experience } from '@/type';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

interface ExperienceFormProps {
  data: Experience[];
  onChange: (data: Experience[]) => void;
}

export default function ExperienceForm({ data, onChange }: ExperienceFormProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      location: '',
      highlights: [],
    };
    onChange([...data, newExp]);
    setExpandedId(newExp.id);
  };

  const removeExperience = (id: string) => {
    onChange(data.filter((exp) => exp.id !== id));
  };

  const updateExperience = (id: string, updates: Partial<Experience>) => {
    onChange(
      data.map((exp) =>
        exp.id === id ? { ...exp, ...updates } : exp
      )
    );
  };

  const addHighlight = (id: string) => {
    const exp = data.find((e) => e.id === id);
    if (exp) {
      const highlights = exp.highlights || [];
      updateExperience(id, { highlights: [...highlights, ''] });
    }
  };

  const removeHighlight = (id: string, idx: number) => {
    const exp = data.find((e) => e.id === id);
    if (exp?.highlights) {
      updateExperience(id, {
        highlights: exp.highlights.filter((_, i) => i !== idx),
      });
    }
  };

  const updateHighlight = (id: string, idx: number, value: string) => {
    const exp = data.find((e) => e.id === id);
    if (exp?.highlights) {
      const updated = [...exp.highlights];
      updated[idx] = value;
      updateExperience(id, { highlights: updated });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Work Experience
        </h2>
        <p className="text-sm text-muted-foreground">
          Detail your professional background and key responsibilities.
        </p>
      </div>

      <div className="space-y-4">
        {data.map((exp) => (
          <div
            key={exp.id}
            className="border border-border rounded-lg bg-card p-4"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === exp.id ? null : exp.id)
                  }
                  className="w-full text-left"
                >
                  <div className="font-semibold text-foreground">
                    {exp.position || 'New Position'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {exp.company || 'Company'}
                    {exp.location && ` • ${exp.location}`}
                  </div>
                </button>
              </div>
              <button
                onClick={() => removeExperience(exp.id)}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {expandedId === exp.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`company-${exp.id}`} className="font-semibold">
                      Company <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`company-${exp.id}`}
                      value={exp.company}
                      onChange={(e) =>
                        updateExperience(exp.id, { company: e.target.value })
                      }
                      placeholder="e.g., Google"
                      className="h-10"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`position-${exp.id}`} className="font-semibold">
                      Position <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`position-${exp.id}`}
                      value={exp.position}
                      onChange={(e) =>
                        updateExperience(exp.id, { position: e.target.value })
                      }
                      placeholder="e.g., Senior Software Engineer"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`startDate-${exp.id}`} className="font-semibold">
                      Start Date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`startDate-${exp.id}`}
                      type="month"
                      value={exp.startDate}
                      onChange={(e) =>
                        updateExperience(exp.id, { startDate: e.target.value })
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`endDate-${exp.id}`} className="font-semibold">
                      End Date
                    </Label>
                    <Input
                      id={`endDate-${exp.id}`}
                      type="month"
                      value={exp.endDate}
                      onChange={(e) =>
                        updateExperience(exp.id, { endDate: e.target.value })
                      }
                      className="h-10"
                      placeholder="Leave blank for current"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`location-${exp.id}`} className="font-semibold">
                      Location (Optional)
                    </Label>
                    <Input
                      id={`location-${exp.id}`}
                      value={exp.location || ''}
                      onChange={(e) =>
                        updateExperience(exp.id, { location: e.target.value })
                      }
                      placeholder="e.g., San Francisco, CA"
                      className="h-10"
                    />
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-3">
                  <Label className="font-semibold">Key Responsibilities & Achievements</Label>
                  <div className="space-y-2">
                    {(exp.highlights || []).map((highlight, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          value={highlight}
                          onChange={(e) =>
                            updateHighlight(exp.id, idx, e.target.value)
                          }
                          placeholder="e.g., Led team of 5 engineers..."
                          className="flex-1 h-9"
                        />
                        <Button
                          onClick={() => removeHighlight(exp.id, idx)}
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
                    onClick={() => addHighlight(exp.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Responsibility
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}

        {data.length === 0 && (
          <div className="text-center py-10 px-4 text-muted-foreground border border-dashed border-border rounded-lg">
            No experience entries yet. Click add below to get started.
          </div>
        )}
      </div>

      <Button onClick={addExperience} className="w-full">
        <Plus size={18} className="mr-2" />
        Add Experience
      </Button>
    </div>
  );
}