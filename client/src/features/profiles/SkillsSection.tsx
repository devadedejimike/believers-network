import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';
import type { SkillView } from './profilesApi';
import { addSkill, removeSkill } from './profilesApi';
import { skillSchema } from './profileSchemas';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';

type SkillFormValues = z.infer<typeof skillSchema>;

const PROFICIENCY_OPTIONS: { value: SkillView['proficiency']; label: string }[] = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];

interface SkillsSectionProps {
  skills: SkillView[];
  onChanged: () => void;
}

/** List of the member's skills with add and remove. Own profile only. */
export function SkillsSection({ skills, onChanged }: SkillsSectionProps) {
  const { state } = useAuth();
  const accessToken = state.status === 'authenticated' ? state.accessToken : null;
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: { name: '', proficiency: 'INTERMEDIATE' },
  });

  const onSubmit = async (values: SkillFormValues) => {
    setActionError(null);
    if (!accessToken) return;
    try {
      await addSkill(accessToken, values.name, values.proficiency);
      reset();
      setAdding(false);
      onChanged();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'We could not add this skill. Please try again.'));
    }
  };

  const onRemove = async (skillId: string) => {
    setActionError(null);
    if (!accessToken) return;
    try {
      await removeSkill(accessToken, skillId);
      onChanged();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'We could not remove this skill. Please try again.'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {skills.length === 0 && !adding && (
          <p className="w-full rounded-2xl border border-dashed border-line bg-surface px-5 py-6 text-sm text-ink-muted">
            No skills added yet. Skills help other members see how you can serve and collaborate.
          </p>
        )}
        {skills.map((entry) => (
          <span
            key={entry.id}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink"
          >
            {entry.skill.name}
            <span className="text-xs font-semibold text-brand-green">
              {PROFICIENCY_OPTIONS.find((option) => option.value === entry.proficiency)?.label}
            </span>
            <button
              type="button"
              onClick={() => void onRemove(entry.id)}
              aria-label={`Remove ${entry.skill.name}`}
              className="rounded-full p-0.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-red-700 dark:hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>

      {adding ? (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
          <div>
            <label htmlFor="skill-name" className="text-sm font-semibold text-ink">
              Skill
            </label>
            <input
              id="skill-name"
              type="text"
              placeholder="Project management"
              aria-invalid={errors.name ? 'true' : 'false'}
              className={inputClass}
              {...register('name')}
            />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <label htmlFor="skill-proficiency" className="text-sm font-semibold text-ink">
              Level
            </label>
            <select id="skill-proficiency" className={inputClass} {...register('proficiency')}>
              {PROFICIENCY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={errors.proficiency?.message} />
          </div>
          {actionError && <FormAlert tone="error">{actionError}</FormAlert>}
          <div className="flex gap-3">
            <Button type="submit" loading={isSubmitting}>
              Add skill
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setAdding(false);
                reset();
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add skill
        </Button>
      )}
    </div>
  );
}
