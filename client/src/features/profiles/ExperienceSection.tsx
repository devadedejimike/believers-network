import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';
import type { ExperienceView } from './profilesApi';
import { addExperience, deleteExperience, updateExperience } from './profilesApi';
import { experienceSchema, type ExperienceFormValues } from './profileSchemas';

const PROFICIENCY_LABELS = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
} as const;

function toFormValues(experience: ExperienceView): ExperienceFormValues {
  return {
    title: experience.title,
    organization: experience.organization ?? '',
    description: experience.description ?? '',
    startDate: experience.startDate ? experience.startDate.slice(0, 10) : '',
    endDate: experience.endDate ? experience.endDate.slice(0, 10) : '',
    isCurrent: experience.isCurrent,
  };
}

interface ExperienceSectionProps {
  experiences: ExperienceView[];
  onChanged: () => void;
}

/** List of experience entries with add, edit and delete. Own profile only. */
export function ExperienceSection({ experiences, onChanged }: ExperienceSectionProps) {
  const { state } = useAuth();
  const accessToken = state.status === 'authenticated' ? state.accessToken : null;
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: { title: '', organization: '', description: '', startDate: '', endDate: '', isCurrent: false },
  });
  const isCurrent = watch('isCurrent');

  const close = () => {
    setAdding(false);
    setEditingId(null);
    reset();
  };

  const startEdit = (experience: ExperienceView) => {
    setAdding(false);
    setEditingId(experience.id);
    reset(toFormValues(experience));
  };

  const onSubmit = async (values: ExperienceFormValues) => {
    setActionError(null);
    if (!accessToken) return;
    const payload = {
      ...values,
      startDate: values.startDate,
      endDate: values.isCurrent ? '' : values.endDate,
    };
    try {
      if (editingId) {
        await updateExperience(accessToken, editingId, payload);
      } else {
        await addExperience(accessToken, payload);
      }
      close();
      onChanged();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'We could not save this entry. Please try again.'));
    }
  };

  const onDelete = async (experienceId: string) => {
    setActionError(null);
    if (!accessToken) return;
    try {
      await deleteExperience(accessToken, experienceId);
      onChanged();
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'We could not remove this entry. Please try again.'));
    }
  };

  const form = (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border border-line bg-canvas p-5">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-ink">{editingId ? 'Edit experience' : 'Add experience'}</h4>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="rounded-full p-1.5 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div>
        <label htmlFor="experience-title" className="text-sm font-semibold text-ink">
          Title
        </label>
        <input
          id="experience-title"
          type="text"
          placeholder="Project manager"
          aria-invalid={errors.title ? 'true' : 'false'}
          className={inputClass}
          {...register('title')}
        />
        <FieldError message={errors.title?.message} />
      </div>

      <div>
        <label htmlFor="experience-organization" className="text-sm font-semibold text-ink">
          Organisation <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <input id="experience-organization" type="text" className={inputClass} {...register('organization')} />
        <FieldError message={errors.organization?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="experience-start" className="text-sm font-semibold text-ink">
            Started <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input id="experience-start" type="date" className={inputClass} {...register('startDate')} />
          <FieldError message={errors.startDate?.message} />
        </div>
        <div>
          <label htmlFor="experience-end" className="text-sm font-semibold text-ink">
            Ended
          </label>
          <input
            id="experience-end"
            type="date"
            aria-invalid={errors.endDate ? 'true' : 'false'}
            disabled={isCurrent}
            className={`${inputClass} disabled:opacity-50`}
            {...register('endDate')}
          />
          <FieldError message={errors.endDate?.message} />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(event) => setValue('isCurrent', event.target.checked, { shouldValidate: true })}
          className="h-4 w-4 accent-brand-green"
        />
        This is my current role
      </label>

      <div>
        <label htmlFor="experience-description" className="text-sm font-semibold text-ink">
          Description <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <textarea id="experience-description" rows={4} className={inputClass} {...register('description')} />
        <FieldError message={errors.description?.message} />
      </div>

      {actionError && <FormAlert tone="error">{actionError}</FormAlert>}

      <div className="flex gap-3">
        <Button type="submit" loading={isSubmitting}>
          {editingId ? 'Save changes' : 'Add entry'}
        </Button>
        <Button type="button" variant="secondary" onClick={close}>
          Cancel
        </Button>
      </div>
    </form>
  );

  return (
    <div className="space-y-4">
      {experiences.length === 0 && !adding && (
        <p className="rounded-2xl border border-dashed border-line bg-surface px-5 py-6 text-sm text-ink-muted">
          No experience added yet. Roles, ministry service and work history appear here.
        </p>
      )}
      {experiences.map((experience) =>
        editingId === experience.id ? (
          form
        ) : (
          <div key={experience.id} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">
                  {experience.title}
                  {experience.isCurrent && (
                    <span className="ml-2 rounded-full bg-brand-green/10 px-2.5 py-0.5 text-xs font-semibold text-brand-green">
                      Current
                    </span>
                  )}
                </p>
                {experience.organization && <p className="mt-0.5 text-sm text-ink-muted">{experience.organization}</p>}
                <p className="mt-1 text-xs text-ink-muted">
                  {[
                    experience.startDate ? experience.startDate.slice(0, 10) : null,
                    experience.isCurrent ? 'Present' : experience.endDate ? experience.endDate.slice(0, 10) : null,
                  ]
                    .filter(Boolean)
                    .join(' - ') || 'No dates given'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={() => startEdit(experience)}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => void onDelete(experience.id)}
                  className="text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  aria-label={`Delete ${experience.title}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {experience.description && (
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{experience.description}</p>
            )}
          </div>
        ),
      )}
      {editingId === null && (adding ? form : (
        <Button variant="secondary" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add experience
        </Button>
      ))}
      {experiences.length > 0 && adding && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-line bg-surface p-6">
            {form}
          </div>
        </div>
      )}
      {experiences.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-ink-muted">
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          Shown on your profile according to your visibility setting.
        </p>
      )}
    </div>
  );
}

export { PROFICIENCY_LABELS };
