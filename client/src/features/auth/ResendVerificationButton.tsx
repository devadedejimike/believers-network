import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { FormAlert, type AlertTone } from '@/components/ui/FormAlert';
import { getApiErrorMessage } from '@/lib/api';
import { EMAIL_RESEND_COOLDOWN_SECONDS } from './authConstants';
import { resendVerification } from './authApi';

/** Asks the server to send a fresh verification link, then waits before allowing another request. */
export function ResendVerificationButton({ email }: { email: string }) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ tone: AlertTone; text: string } | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const handleResend = async () => {
    setPending(true);
    setNotice(null);
    try {
      const response = await resendVerification(email);
      setNotice({ tone: 'success', text: response.message });
    } catch (error) {
      setNotice({
        tone: 'error',
        text: getApiErrorMessage(error, 'We could not send a new link right now. Please try again shortly.'),
      });
    } finally {
      setPending(false);
      setSecondsLeft(EMAIL_RESEND_COOLDOWN_SECONDS);
    }
  };

  const cooling = secondsLeft > 0;

  return (
    <div className="space-y-4">
      <Button variant="secondary" loading={pending} disabled={cooling} onClick={handleResend}>
        {cooling ? `Send a new link in ${secondsLeft}s` : 'Send a new verification link'}
      </Button>
      {notice && <FormAlert tone={notice.tone}>{notice.text}</FormAlert>}
    </div>
  );
}
