import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AtSign, Loader2, MapPin, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { choiceClass, inputClass } from '@/components/ui/formStyles';
import { ErrorState } from '@/components/ui/StateViews';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { fetchOwnProfile, updateProfile, type OwnProfileView } from '@/features/profiles/profilesApi';
import { editProfileSchema, type EditProfileFormValues } from '@/features/profiles/profileSchemas';
import { SkillsSection } from '@/features/profiles/SkillsSection';
import { ExperienceSection } from '@/features/profiles/ExperienceSection';

const VISIBILITY_OPTIONS = [
  { value: 'MEMBERS_ONLY', title: 'Members only', description: 'Other signed-in members can see your profile. Recommended.' },
  { value: 'PUBLIC', title: 'Public', description: 'Anyone visiting the website can see your profile.' },
  { value: 'PRIVATE', title: 'Private', description: 'Only you can see your profile.' },
] as const;

/** The member's own profile: view, edit, and manage skills and experiences. */
export function MemberProfilePage() {
  useDocumentMeta('Your profile | BELIEVERS NETWORK', 'Your BELIEVERS NETWORK member profile.');
  const { state } = useAuth();
  const accessToken = state.status === 'authenticated' ? state.accessToken : null;
  const [profile, setProfile] = useState<OwnProfileView | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setLoadError(null);
    try {
      setProfile(await fetchOwnProfile(accessToken));
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'We could not load your profile. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div role="status" className="flex items-center justify-center gap-3 py-32 text-ink-muted">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span className="text-sm">Loading your profile</span>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-16 lg:px-8 lg:py-24">
        <ErrorState message={loadError ?? 'Your profile could not be loaded.'} onRetry={() => void load()} />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 lg:px-8 lg:py-24">
      {editing ? (
        <ProfileEditForm
          profile={profile}
          onSaved={() => {
            setEditing(false);
            void load();
          }}
          onCancel={() => setEditing(false)}
          accessToken={accessToken}
          saveError={saveError}
          setSaveError={setSaveError}
        />
      ) : (
        <ProfileDisplay
          profile={profile}
          onEdit={() => setEditing(true)}
          onSkillsChanged={() => void load()}
          onExperiencesChanged={() => void load()}
        />
      )}
    </section>
  );
}

interface ProfileDisplayProps {
  profile: OwnProfileView;
  onEdit: () => void;
  onSkillsChanged: () => void;
  onExperiencesChanged: () => void;
}

function ProfileDisplay({ profile, onEdit, onSkillsChanged, onExperiencesChanged }: ProfileDisplayProps) {
  const visibilityLabel = VISIBILITY_OPTIONS.find((option) => option.value === profile.visibility)?.title ?? profile.visibility;

  return (
    <div className="space-y-10">
      <div className="rounded-3xl border border-line bg-surface p-6 md:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold leading-[1.2] text-ink md:text-4xl">{profile.displayName}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
              <AtSign className="h-4 w-4" aria-hidden="true" />
              {profile.username}
            </p>
            {profile.location && (
              <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {profile.location}
              </p>
            )}
          </div>
          <Button variant="secondary" onClick={onEdit}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit profile
          </Button>
        </div>
        {profile.biography && <p className="mt-6 text-base leading-relaxed text-ink-muted">{profile.biography}</p>}
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Visibility: {visibilityLabel}
        </p>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-ink">Skills</h2>
        <div className="mt-5">
          <SkillsSection skills={profile.skills} onChanged={onSkillsChanged} />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-ink">Experience</h2>
        <div className="mt-5">
          <ExperienceSection experiences={profile.experiences} onChanged={onExperiencesChanged} />
        </div>
      </div>
    </div>
  );
}

interface ProfileEditFormProps {
  profile: OwnProfileView;
  accessToken: string | null;
  saveError: string | null;
  setSaveError: (message: string | null) => void;
  onSaved: () => void;
  onCancel: () => void;
}

function ProfileEditForm({ profile, accessToken, saveError, setSaveError, onSaved, onCancel }: ProfileEditFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      displayName: profile.displayName,
      biography: profile.biography ?? '',
      location: profile.location ?? '',
      visibility: profile.visibility,
    },
  });
  const visibility = watch('visibility');

  const onSubmit = async (values: EditProfileFormValues) => {
    setSaveError(null);
    if (!accessToken) return;
    try {
      await updateProfile(accessToken, values);
      onSaved();
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'We could not save your profile. Please try again.'));
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 md:p-10">
      <h1 className="text-3xl font-bold leading-[1.2] text-ink md:text-4xl">Edit your profile</h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">
        Your username, <span className="font-semibold text-ink">{profile.username}</span>, cannot be changed.
      </p>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        <div>
          <label htmlFor="edit-display-name" className="text-sm font-semibold text-ink">
            Display name
          </label>
          <input
            id="edit-display-name"
            type="text"
            aria-invalid={errors.displayName ? 'true' : 'false'}
            className={inputClass}
            {...register('displayName')}
          />
          <FieldError message={errors.displayName?.message} />
        </div>

        <div>
          <label htmlFor="edit-location" className="text-sm font-semibold text-ink">
            Location <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input id="edit-location" type="text" className={inputClass} {...register('location')} />
          <FieldError message={errors.location?.message} />
        </div>

        <div>
          <label htmlFor="edit-biography" className="text-sm font-semibold text-ink">
            Your story <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <textarea id="edit-biography" rows={5} className={inputClass} {...register('biography')} />
          <FieldError message={errors.biography?.message} />
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-ink">Who can see your profile?</legend>
          <div className="mt-3 space-y-3">
            {VISIBILITY_OPTIONS.map((option) => (
              <label key={option.value} className={choiceClass}>
                <input
                  type="radio"
                  name="edit-visibility"
                  value={option.value}
                  checked={visibility === option.value}
                  onChange={() => setValue('visibility', option.value, { shouldValidate: true })}
                  className="mt-0.5 h-4 w-4 accent-brand-green"
                />
                <span>
                  <span className="block font-semibold text-ink">{option.title}</span>
                  <span className="mt-0.5 block text-ink-muted">{option.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {saveError && <FormAlert tone="error">{saveError}</FormAlert>}

        <div className="flex gap-3">
          <Button type="submit" size="lg" loading={isSubmitting}>
            Save changes
          </Button>
          <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
