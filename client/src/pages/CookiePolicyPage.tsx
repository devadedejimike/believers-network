import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { LegalDocument } from '@/components/legal/LegalDocument';

/**
 * Cookie policy. The public website sets no analytics or advertising cookies.
 * Only the theme preference is stored, in the browser's local storage.
 */
export function CookiePolicyPage() {
  useDocumentMeta(
    'Cookie Policy | BELIEVERS NETWORK',
    'How BELIEVERS NETWORK uses cookies and similar browser storage on its public website.',
  );

  return (
    <LegalDocument
      eyebrow="Cookie policy"
      title="Cookies and similar technologies"
      lead="This policy explains how the public BELIEVERS NETWORK website uses cookies and similar technologies, and what choices you have."
      sections={[
        {
          heading: 'What we use today',
          body: (
            <>
              <p>
                The public website does not set analytics cookies or advertising cookies. It stores one
                browser preference, your chosen theme (light, dark or system), in local storage on your
                device so the site looks the way you selected. This is not used to track you.
              </p>
            </>
          ),
        },
        {
          heading: 'Strictly necessary storage',
          body: (
            <p>
              Once member accounts are available, we expect to use a session cookie that keeps you signed
              in securely. [Confirm final session storage approach before launch.]
            </p>
          ),
        },
        {
          heading: 'Future analytics or advertising',
          body: (
            <p>
              If we ever add analytics or advertising technologies, this page will be updated first and,
              where the law requires it, you will be asked for consent before they are used.
            </p>
          ),
        },
        {
          heading: 'Managing storage',
          body: (
            <p>
              You can clear stored preferences through your browser settings at any time. Clearing them will
              reset the theme to follow your device.
            </p>
          ),
        },
      ]}
    />
  );
}
