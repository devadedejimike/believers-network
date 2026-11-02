import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { getApiErrorMessage } from '@/lib/api';
import { registerMember } from './authApi';
import { registerSchema, type RegisterFormValues } from './authSchemas';
import type { EmailDeliveryResult } from './authTypes';
import { RegisterProfileFields } from './RegisterProfileFields';
import { RegisterCommitmentFields } from './RegisterCommitmentFields';

interface RegisterFormProps {
  onRegistered: (result: EmailDeliveryResult, email: string) => void;
}

const DEFAULT_VALUES: RegisterFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  whatsappNumber: '',
  sex: '',
  denomination: '',
  denominationOther: '',
  christianJourney: '',
  acceptFoundationalBeliefs: false,
  acceptTerms: false,
  acceptPrivacy: false,
  acceptCommunityGuidelines: false,
};

/** Full registration form. Validation runs in the browser and again on the server. */
export function RegisterForm({ onRegistered }: RegisterFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const methods = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    try {
      const result = await registerMember(values);
      onRegistered(result, values.email);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'We could not create your account. Please try again.'));
    }
  };

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(onSubmit)} className="space-y-12">
        <RegisterProfileFields />
        <RegisterCommitmentFields />

        {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

        <div className="flex flex-col gap-4">
          <Button type="submit" size="lg" loading={methods.formState.isSubmitting} className="w-full">
            Create my account
          </Button>
          <p className="text-center text-sm text-ink-muted">
            Already a member?{' '}
            <Link to="/sign-in" className="font-semibold text-brand-green underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </FormProvider>
  );
}
