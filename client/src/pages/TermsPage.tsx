import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { LegalDocument } from '@/components/legal/LegalDocument';

/** Draft terms and conditions. No governing law is stated because it has not been decided. */
export function TermsPage() {
  useDocumentMeta(
    'Terms and Conditions | BELIEVERS NETWORK',
    'The terms that apply to using the BELIEVERS NETWORK website and member services.',
  );

  return (
    <LegalDocument
      eyebrow="Terms and conditions"
      title="Terms of use"
      lead="These terms set out the rules for using BELIEVERS NETWORK, including who may join, what you are responsible for and how disputes are handled."
      sections={[
        {
          heading: '1. Eligibility',
          body: (
            <p>
              Membership is open to people who are willing to agree with these terms and the Community
              Guidelines. [Minimum age and any additional eligibility conditions to be supplied.]
            </p>
          ),
        },
        {
          heading: '2. Your account',
          body: (
            <p>
              You are responsible for keeping your login details secure and for activity under your
              account. You must provide accurate information and tell us promptly if your account is used
              without permission.
            </p>
          ),
        },
        {
          heading: '3. Acceptable use',
          body: (
            <p>
              You agree to use the platform lawfully and in line with the Community Guidelines. You must not
              attempt to access accounts or data that do not belong to you, or interfere with the service.
            </p>
          ),
        },
        {
          heading: '4. Your content',
          body: (
            <p>
              You keep ownership of the content you post. You give BELIEVERS NETWORK permission to host and
              display that content so the service can operate. You confirm that you have the right to share
              what you post. [Licence scope to be confirmed by legal counsel.]
            </p>
          ),
        },
        {
          heading: '5. Moderation and suspension',
          body: (
            <p>
              We may remove content or suspend accounts that break these terms or the Community Guidelines.
              Reports are reviewed by people with appropriate authority, and decisions are recorded.
              [Appeal process to be defined.]
            </p>
          ),
        },
        {
          heading: '6. Intellectual property',
          body: (
            <p>
              The BELIEVERS NETWORK name, logo, design and written materials belong to the organisation or
              its licensors. You may not copy or reuse them without permission.
            </p>
          ),
        },
        {
          heading: '7. Limitation of liability',
          body: (
            <p>
              The service is provided as it is made available. [Limitation of liability wording to be
              supplied by legal counsel.]
            </p>
          ),
        },
        {
          heading: '8. Governing law and disputes',
          body: (
            <p>
              [Governing law and dispute resolution process to be supplied by the organisation and reviewed
              by legal counsel.]
            </p>
          ),
        },
      ]}
    />
  );
}
