'use client';

import { useState } from 'react';
import { Certification } from '@/type';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

interface CertificationsFormProps {
  data: Certification[];
  onChange: (data: Certification[]) => void;
}

export default function CertificationsForm({ data, onChange }: CertificationsFormProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addCertification = () => {
    const newCert: Certification = {
      id: Date.now().toString(),
      name: '',
      issuer: '',
      date: '',
      expiryDate: '',
      credentialId: '',
      link: '',
    };
    onChange([...data, newCert]);
    setExpandedId(newCert.id);
  };

  const removeCertification = (id: string) => {
    onChange(data.filter((cert) => cert.id !== id));
  };

  const updateCertification = (id: string, updates: Partial<Certification>) => {
    onChange(
      data.map((cert) =>
        cert.id === id ? { ...cert, ...updates } : cert
      )
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Certifications
        </h2>
        <p className="text-sm text-muted-foreground">
          Professional certifications that demonstrate your expertise.
        </p>
      </div>

      <div className="space-y-4">
        {data?.map((cert) => (
          <div
            key={cert.id}
            className="border border-border rounded-lg bg-card p-4"
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <button
                  onClick={() =>
                    setExpandedId(expandedId === cert.id ? null : cert.id)
                  }
                  className="w-full text-left"
                >
                  <div className="font-semibold text-foreground">
                    {cert.name || 'New Certification'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {cert.issuer || 'Issuer'}
                  </div>
                </button>
              </div>
              <button
                onClick={() => removeCertification(cert.id)}
                className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {expandedId === cert.id && (
              <div className="mt-4 pt-4 border-t border-border space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`name-${cert.id}`} className="font-semibold">
                      Certification Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`name-${cert.id}`}
                      value={cert.name}
                      onChange={(e) =>
                        updateCertification(cert.id, { name: e.target.value })
                      }
                      placeholder="e.g., AWS Solutions Architect"
                      className="h-10"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor={`issuer-${cert.id}`} className="font-semibold">
                      Issuing Organization <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`issuer-${cert.id}`}
                      value={cert.issuer}
                      onChange={(e) =>
                        updateCertification(cert.id, { issuer: e.target.value })
                      }
                      placeholder="e.g., Amazon Web Services"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`date-${cert.id}`} className="font-semibold">
                      Issue Date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id={`date-${cert.id}`}
                      type="month"
                      value={cert.date}
                      onChange={(e) =>
                        updateCertification(cert.id, { date: e.target.value })
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`expiry-${cert.id}`} className="font-semibold">
                      Expiry Date (Optional)
                    </Label>
                    <Input
                      id={`expiry-${cert.id}`}
                      type="month"
                      value={cert.expiryDate || ''}
                      onChange={(e) =>
                        updateCertification(cert.id, {
                          expiryDate: e.target.value,
                        })
                      }
                      className="h-10"
                      placeholder="Leave blank if no expiry"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`credentialId-${cert.id}`} className="font-semibold">
                      Credential ID (Optional)
                    </Label>
                    <Input
                      id={`credentialId-${cert.id}`}
                      value={cert.credentialId || ''}
                      onChange={(e) =>
                        updateCertification(cert.id, {
                          credentialId: e.target.value,
                        })
                      }
                      placeholder="e.g., ABC-12345"
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`link-${cert.id}`} className="font-semibold">
                      Credential URL (Optional)
                    </Label>
                    <Input
                      id={`link-${cert.id}`}
                      type="url"
                      value={cert.link || ''}
                      onChange={(e) =>
                        updateCertification(cert.id, { link: e.target.value })
                      }
                      placeholder="e.g., https://credly.com/badges/..."
                      className="h-10"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {data.length === 0 && (
          <div className="text-center py-10 px-4 text-muted-foreground border border-dashed border-border rounded-lg">
            No certifications yet. They're optional but a great addition!
          </div>
        )}
      </div>

      <Button onClick={addCertification} className="w-full">
        <Plus size={18} className="mr-2" />
        Add Certification
      </Button>
    </div>
  );
}