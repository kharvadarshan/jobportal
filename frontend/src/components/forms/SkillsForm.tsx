'use client';

import { useState } from 'react';
import { Skill } from '@/type';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface SkillsFormProps {
  data: Skill[];
  onChange: (data: Skill[]) => void;
}

const PRESET_CATEGORIES = [
  'Programming Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud & DevOps',
  'Tools & Platforms',
  'Soft Skills',
];

export default function SkillsForm({ data, onChange }: SkillsFormProps) {
  const [newCategory, setNewCategory] = useState('');
  const [newItem, setNewItem] = useState<Record<number, string>>({});

  const addCategory = (cat: string) => {
    if (!cat.trim() || data.some((s) => s.category === cat)) return;
    onChange([...data, { category: cat, items: [] }]);
    setNewCategory('');
  };

  const removeCategory = (idx: number) => {
    onChange(data.filter((_, i) => i !== idx));
  };

  const addItem = (catIdx: number) => {
    const item = newItem[catIdx]?.trim();
    if (!item) return;
    const updated = [...data];
    updated[catIdx] = { ...updated[catIdx], items: [...updated[catIdx].items, item] };
    onChange(updated);
    setNewItem((prev) => ({ ...prev, [catIdx]: '' }));
  };

  const removeItem = (catIdx: number, itemIdx: number) => {
    const updated = [...data];
    updated[catIdx] = {
      ...updated[catIdx],
      items: updated[catIdx].items.filter((_, i) => i !== itemIdx),
    };
    onChange(updated);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Skills
        </h2>
        <p className="text-sm text-muted-foreground">
          Organize your skills by category for maximum ATS impact.
        </p>
      </div>

      {/* Preset categories */}
      <div className="space-y-3">
        <label className="text-sm font-semibold text-foreground leading-none font-medium select-none">Quick Add Category</label>
        <div className="flex flex-wrap gap-2">\
          {PRESET_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => addCategory(cat)}
              disabled={data.some((s) => s.category === cat)}
              className={`px-3 py-1 text-xs rounded-full border transition-all ${
                data.some((s) => s.category === cat)
                  ? 'bg-muted border-muted-foreground/20 text-muted-foreground cursor-default'
                  : 'border-border bg-background hover:bg-accent text-foreground cursor-pointer'
              }`}
            >
              {data.some((s) => s.category === cat) ? '✓ ' : '+ '}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Custom category */}
      <div className="flex gap-2">
        <Input
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addCategory(newCategory)}
          placeholder="Custom category name..."
          className="flex-1"
        />
        <Button
          onClick={() => addCategory(newCategory)}
          className="px-4"
        >
          Add
        </Button>
      </div>

      {/* Skill categories */}
      <div className="space-y-4">
        {data.map((skill, catIdx) => (
          <div
            key={catIdx}
            className="border border-border rounded-lg bg-card p-4"
          >
            <div className="flex justify-between items-center mb-3">
              <div className="text-sm font-semibold text-primary">
                {skill.category}
              </div>
              <button
                onClick={() => removeCategory(catIdx)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {skill.items.map((item, itemIdx) => (
                <span
                  key={itemIdx}
                  className="px-2.5 py-1 rounded-md bg-muted border border-border text-xs text-foreground flex items-center gap-2"
                >
                  {item}
                  <button
                    onClick={() => removeItem(catIdx, itemIdx)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                value={newItem[catIdx] || ''}
                onChange={(e) => setNewItem((prev) => ({ ...prev, [catIdx]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && addItem(catIdx)}
                placeholder="Add skill..."
                className="text-sm h-8"
              />
              <Button
                onClick={() => addItem(catIdx)}
                variant="outline"
                className="px-3 text-sm"
              >
                Add
              </Button>
            </div>
          </div>
        ))}

        {data.length === 0 && (
          <div className="text-center py-10 px-4 text-muted-foreground border border-dashed border-border rounded-lg">
            Add a skill category above to get started
          </div>
        )}
      </div>
    </div>
  );
}