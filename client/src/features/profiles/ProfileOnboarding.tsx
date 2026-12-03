import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { choiceClass, inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { createProfile } from './profilesApi';
import { onboardingSchema, type OnboardingFormValues } from './profileSchemas';

const VISIBILITY_OPTIONS = [
  {
    value: 'MEMBERS_ONLY',
    title: 'Members only',
    description: 'Other signed-in members can see your profile. Recommended.',
  },
  {
    value: 'PUBLIC',
    title: 'Public',
    description: 'Anyone visiting the website can see your profile.',
  },
  {
    value: 'PRIVATE',
    title: 'Private',
    description: 'Only you can see your profile. You can change this later.',
  },
] as const;

/** One-time step after signing in for the first time: choose a username and display name. */
export function ProfileOnboarding() {
  const { state } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      username: '',
      displayName: state.status === 'authenticated' ? `${state.member.firstName} ${state.member.lastName}` : '',
      biography: '',
      location: '',
      visibility: 'MEMBERS_ONLY',
    },
  });
  const visibility = watch('visibility');

  const onSubmit = async (values: OnboardingFormValues) => {
    setSubmitError(null);
    if (state.status !== 'authenticated') return;
    try {
      await createProfile(state.accessToken, values);
      navigate('/member/profile', { replace: true });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'We could not create your profile. Please try again.'));
    }
  };

  return (
    <AuthLayout
      title="Create your profile"
      description="Your profile is how other members recognise you in the network. You can change everything except your username later."
      wide
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label htmlFor="profile-username" className="text-sm font-semibold text-ink">
            Username
          </label>
          <input
            id="profile-username"
            type="text"
            autoComplete="off"
            placeholder="grace_adeyemi"
            aria-invalid={errors.username ? 'true' : 'false'}
            aria-describedby={errors.username ? 'profile-username-error' : undefined}
            className={inputClass}
            {...register('username')}
          />
          <FieldError id="profile-username-error" message={errors.username?.message} />
        </div>

        <div>
          <label htmlFor="profile-display-name" className="text-sm font-semibold text-ink">
            Display name
          </label>
          <input
            id="profile-display-name"
            type="text"
            aria-invalid={errors.displayName ? 'true' : 'false'}
            aria-describedby={errors.displayName ? 'profile-display-name-error' : undefined}
            className={inputClass}
            {...register('displayName')}
          />
          <FieldError id="profile-display-name-error" message={errors.displayName?.message} />
        </div>

        <div>
          <label htmlFor="profile-location" className="text-sm font-semibold text-ink">
            Location <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input
            id="profile-location"
            type="text"
            placeholder="Ibadan, Nigeria"
            aria-invalid={errors.location ? 'true' : 'false'}
            className={inputClass}
            {...register('location')}
          />
          <FieldError message={errors.location?.message} />
        </div>

        <div>
          <label htmlFor="profile-biography" className="text-sm font-semibold text-ink">
            Your story <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="profile-biography"
            rows={5}
            placeholder="Share your journey, your work and what you are building."
            aria-invalid={errors.biography ? 'true' : 'false'}
            className={inputClass}
            {...register('biography')}
          />
          <FieldError message={errors.biography?.message} />
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-ink">Who can see your profile?</legend>
          <div className="mt-3 space-y-3">
            {VISIBILITY_OPTIONS.map((option) => (
              <label key={option.value} className={choiceClass} aria-invalid={visibility === option.value}>
                <input
                  type="radio"
                  name="visibility"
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

        {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

        <div className="flex items-center gap-4">
          <Button type="submit" size="lg" loading={isSubmitting}>
            Create profile
          </Button>
          <span className="flex items-center gap-2 text-sm text-ink-muted">
            <UserRound className="h-4 w-4" aria-hidden="true" />
            You can edit this any time.
          </span>
        </div>
      </form>
    </AuthLayout>
  );
}
