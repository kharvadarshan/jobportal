'use client';

import { PersonalInfo } from '@/type';
import { Input } from '@/components/ui/input';

interface PersonalInfoFormProps {
  data: Partial<PersonalInfo>;
  onChange: (data: Partial<PersonalInfo>) => void;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  const fieldId = `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className="font-semibold text-foreground text-sm leading-none font-medium select-none">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      <Input
        id={fieldId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10"
      />
    </div>
  );
}

export default function PersonalInfoForm({ data, onChange }: PersonalInfoFormProps) {
  const update = (key: keyof PersonalInfo, value: string) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Personal Information
        </h2>
        <p className="text-sm text-muted-foreground">
          Your basic contact details — the first thing recruiters see.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Field
            label="Full Name"
            required
            value={data.fullName || ''}
            onChange={(v) => update('fullName', v)}
            placeholder="Alex Johnson"
          />
        </div>
        <Field
          label="Email Address"
          required
          type="email"
          value={data.email || ''}
          onChange={(v) => update('email', v)}
          placeholder="alex@example.com"
        />
        <Field
          label="Phone Number"
          required
          type="tel"
          value={data.phone || ''}
          onChange={(v) => update('phone', v)}
          placeholder="+1 (555) 000-0000"
        />
        <Field
          label="Location"
          required
          value={data.location || ''}
          onChange={(v) => update('location', v)}
          placeholder="San Francisco, CA"
        />
        <Field
          label="LinkedIn URL"
          value={data.linkedin || ''}
          onChange={(v) => update('linkedin', v)}
          placeholder="linkedin.com/in/alexjohnson"
        />
        <Field
          label="GitHub URL"
          value={data.github || ''}
          onChange={(v) => update('github', v)}
          placeholder="github.com/alexjohnson"
        />
        <div className="col-span-2">
          <Field
            label="Personal Website"
            value={data.website || ''}
            onChange={(v) => update('website', v)}
            placeholder="alexjohnson.dev"
          />
        </div>
        <div className="col-span-2 space-y-2">
          <label htmlFor="summary" className="font-semibold text-foreground text-sm leading-none font-medium select-none">
            Professional Summary
          </label>
          <textarea
            id="summary"
            value={data.summary || ''}
            onChange={(e) => update('summary', e.target.value)}
            placeholder="A brief 2-3 sentence summary highlighting your expertise, key skills, and career goals..."
            className="w-full h-24 px-3 py-2 border border-input rounded-md bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-vertical"
          />
          <div className="text-xs text-muted-foreground">
            {(data.summary || '').length}/400 characters recommended
          </div>
        </div>
      </div>
    </div>
  );
}