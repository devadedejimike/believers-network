import { useSearchParams } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function ResetPasswordPage() {
  useDocumentMeta('Choose a new password | BELIEVERS NETWORK', 'Set a new password for your account.');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  return (
    <AuthLayout title="Choose a new password" description="Enter a new password for your account.">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-6">
          <FormAlert tone="error">This reset link is incomplete. Request a new link and try again.</FormAlert>
          <ButtonLink to="/forgot-password" size="lg" className="w-full">
            Request a new link
          </ButtonLink>
        </div>
      )}
    </AuthLayout>
  );
}
