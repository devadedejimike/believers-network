import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { AuthLayout } from './AuthLayout';
import { changeUnverifiedEmail } from './authApi';
import { emailOnlySchema, type EmailOnlyFormValues } from './authSchemas';
import type { EmailDeliveryResult } from './authTypes';
import { ResendVerificationButton } from './ResendVerificationButton';
import { useAuth } from './useAuth';

/** Shown to signed-in members whose email is not verified yet. Blocks the member area until verified. */
export function VerifyPendingPanel() {
  const { state, signOut, updateMember } = useAuth();
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null);

  if (state.status !== 'authenticated') return null;
  const { member, accessToken } = state;

  return (
    <AuthLayout
      title="Verify your email to continue"
      description={`We sent a verification link to ${member.email}. Open it to activate your membership.`}
    >
      <div className="space-y-6">
        {notice && <FormAlert tone={notice.tone}>{notice.text}</FormAlert>}
        <ResendVerificationButton email={member.email} />

        {showChangeEmail ? (
          <ChangeEmailForm
            accessToken={accessToken}
            onChanged={(result) => {
              updateMember(result.member);
              setNotice({ tone: result.verificationEmailSent ? 'success' : 'warning', text: result.message });
              setShowChangeEmail(false);
            }}
            onCancel={() => setShowChangeEmail(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setShowChangeEmail(true)}
            className="text-sm font-semibold text-brand-green underline-offset-4 hover:underline"
          >
            Entered the wrong email address?
          </button>
        )}

        <button
          type="button"
          onClick={() => void signOut()}
          className="block text-sm font-semibold text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Sign out
        </button>
      </div>
    </AuthLayout>
  );
}

interface ChangeEmailFormProps {
  accessToken: string;
  onChanged: (result: EmailDeliveryResult) => void;
  onCancel: () => void;
}

/** Lets an unverified member correct their email address before verifying it. */
function ChangeEmailForm({ accessToken, onChanged, onCancel }: ChangeEmailFormProps) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyFormValues>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: EmailOnlyFormValues) => {
    setError(null);
    try {
      onChanged(await changeUnverifiedEmail(accessToken, values.email));
    } catch (caught) {
      setError(getApiErrorMessage(caught, 'We could not change your email address. Please try again.'));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl bg-surface-muted p-5">
      <div>
        <label htmlFor="change-email" className="text-sm font-semibold text-ink">
          Correct email address
        </label>
        <input
          id="change-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'change-email-error' : undefined}
          className={inputClass}
          {...register('email')}
        />
        <FieldError id="change-email-error" message={errors.email?.message} />
      </div>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <div className="flex gap-3">
        <Button type="submit" loading={isSubmitting}>
          Save and send link
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

