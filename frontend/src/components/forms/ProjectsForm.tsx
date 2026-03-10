'use client';

import { useState } from 'react';
import { Project } from '@/type';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

interface ProjectsFormProps {
  data: Project[];
  onChange: (data: Project[]) => void;
}

export default function ProjectsForm({ data, onChange }: ProjectsFormProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: '',
      description: '',
      technologies: [],
      link: '',
      highlights: [],
    };
    onChange([...data, newProject]);
    setExpandedId(newProject.id);
  };

  const removeProject = (id: string) => {
    onChange(data.filter((proj) => proj.id !== id));
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    onChange(
      data.map((proj) =>
        proj.id === id ? { ...proj, ...updates } : proj
      )
    );
  };

  const addTechnology = (id: string, tech: string) => {
    const project = data.find((p) => p.id === id);
    if (project && tech.trim()) {
      const techs = project.technologies || [];
      if (!techs.includes(tech)) {
        updateProject(id, { technologies: [...techs, tech] });
      }
    }
  };

  const removeTechnology = (id: string, tech: string) => {
    const project = data.find((p) => p.id === id);
    if (project?.technologies) {
      updateProject(id, {
        technologies: project.technologies.filter((t) => t !== tech),
      });
    }
  };

  const addHighlight = (id: string) => {
    const project = data.find((p) => p.id === id);
    if (project) {
      const highlights = project.highlights || [];
      updateProject(id, { highlights: [...highlights, ''] });
    }
  };

  const removeHighlight = (id: string, idx: number) => {
    const project = data.find((p) => p.id === id);
    if (project?.highlights) {
      updateProject(id, {
        highlights: project.highlights.filter((_, i) => i !== idx),
      });
    }
  };

  const updateHighlight = (id: string, idx: number, value: string) => {
    const project = data.find((p) => p.id === id);
    if (project?.highlights) {
      const updated = [...project.highlights];
      updated[idx] = value;
      updateProject(id, { highlights: updated });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Projects
        </h2>
        <p className="text-sm text-muted-foreground">
          Showcase your most impactful projects and accomplishments.
        </p>
      </div>

      <div className="space-y-4">
        {data.map((project) => (
          <div
            key={project.id}
            className="border border-border rounded-lg bg-card p-4"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === project.id ? null : project.id)
                  }
                  className="w-full text-left"
                >
                  <div className="font-semibold text-foreground">
                    {project.name || 'New Project'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {project.technologies?.slice(0, 3).join(', ')}
                    {project.technologies && project.technologies.length > 3
                      ? '...'
                      : ''}
                  </div>
                </button>
              </div>
              <button
                onClick={() => removeProject(project.id)}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {expandedId === project.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`name-${project.id}`} className="font-semibold">
                    Project Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id={`name-${project.id}`}
                    value={project.name}
                    onChange={(e) =>
                      updateProject(project.id, { name: e.target.value })
                    }
                    placeholder="e.g., E-commerce Platform"
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`description-${project.id}`} className="font-semibold">
                    Description <span className="text-destructive">*</span>
                  </Label>
                  <textarea
                    id={`description-${project.id}`}
                    value={project.description}
                    onChange={(e) =>
                      updateProject(project.id, {
                        description: e.target.value,
                      })
                    }
                    placeholder="Brief overview of the project..."
                    className="w-full h-20 px-3 py-2 border border-input rounded-md bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-vertical"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`link-${project.id}`} className="font-semibold">
                    Project Link (Optional)
                  </Label>
                  <Input
                    id={`link-${project.id}`}
                    type="url"
                    value={project.link || ''}
                    onChange={(e) =>
                      updateProject(project.id, { link: e.target.value })
                    }
                    placeholder="https://github.com/..."
                    className="h-10"
                  />
                </div>

                {/* Technologies */}
                <div className="space-y-3">
                  <Label className="font-semibold">Technologies Used</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(project.technologies || []).map((tech) => (
                      <div
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-primary/10 border border-primary/30 text-sm text-primary flex items-center gap-2"
                      >
                        {tech}
                        <button
                          onClick={() => removeTechnology(project.id, tech)}
                          className="text-primary/70 hover:text-primary transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add technology (e.g., React)"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addTechnology(project.id, e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                      className="flex-1 h-9"
                    />
                    <Button
                      onClick={(e) => {
                        const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                        addTechnology(project.id, input.value);
                        input.value = '';
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-3">
                  <Label className="font-semibold">Key Highlights</Label>
                  <div className="space-y-2">
                    {(project.highlights || []).map((highlight, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          value={highlight}
                          onChange={(e) =>
                            updateHighlight(project.id, idx, e.target.value)
                          }
                          placeholder="Add project highlight..."
                          className="flex-1 h-9"
                        />
                        <Button
                          onClick={() => removeHighlight(project.id, idx)}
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
                    onClick={() => addHighlight(project.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Highlight
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}

        {data.length === 0 && (
          <div className="text-center py-10 px-4 text-muted-foreground border border-dashed border-border rounded-lg">
            No projects yet. Click add below to get started.
          </div>
        )}
      </div>

      <Button onClick={addProject} className="w-full">
        <Plus size={18} className="mr-2" />
        Add Project
      </Button>
    </div>
  );
}
