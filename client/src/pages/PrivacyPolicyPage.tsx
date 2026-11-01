import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { LegalDocument } from '@/components/legal/LegalDocument';

/** Draft privacy policy. Bracketed items must be completed by the organisation before launch. */
export function PrivacyPolicyPage() {
  useDocumentMeta(
    'Privacy Policy | BELIEVERS NETWORK',
    'How BELIEVERS NETWORK collects, uses, shares, keeps and protects personal information, and the rights members have over their data.',
  );

  return (
    <LegalDocument
      eyebrow="Privacy policy"
      title="How we handle your information"
      lead="This policy explains what personal information BELIEVERS NETWORK collects, why we use it, who we share it with, how long we keep it and what rights you have."
      sections={[
        {
          heading: '1. Who we are',
          body: (
            <p>
              BELIEVERS NETWORK is operated by [legal entity name to be supplied], registered at
              [registered address to be supplied]. Privacy questions can be sent through the contact
              page or to [data protection contact to be supplied].
            </p>
          ),
        },
        {
          heading: '2. Information we collect',
          body: (
            <>
              <p>Depending on how you use the website and, later, the member application, we may collect:</p>
              <ul>
                <li>Contact details you send us, such as your name, email address and message.</li>
                <li>Account details, profile information and content you choose to publish, once accounts are available.</li>
                <li>Technical information needed to operate and secure the service, such as request logs.</li>
              </ul>
            </>
          ),
        },
        {
          heading: '3. Why we use your information',
          body: (
            <ul>
              <li>To respond to your enquiries and registration interest.</li>
              <li>To provide member features you have chosen to use.</li>
              <li>To keep the service secure and to prevent abuse.</li>
              <li>To meet legal obligations. [Lawful bases to be confirmed by legal counsel.]</li>
            </ul>
          ),
        },
        {
          heading: '4. Sharing your information',
          body: (
            <p>
              We do not sell personal information. We share it only with service providers that help us
              run the platform, under appropriate agreements, and where the law requires it. [Named
              service providers and hosting locations to be supplied.]
            </p>
          ),
        },
        {
          heading: '5. Retention',
          body: (
            <p>
              Contact messages are kept for [retention period to be supplied] and then deleted or
              anonymised, unless a longer period is required to resolve a matter.
            </p>
          ),
        },
        {
          heading: '6. Security',
          body: (
            <p>
              We use encryption in transit, access controls and monitoring. No system is completely
              secure, so please avoid sending sensitive information through the contact form.
            </p>
          ),
        },
        {
          heading: '7. Your rights',
          body: (
            <p>
              Depending on where you live, you may have the right to access, correct, export or delete
              your personal information, and to object to or restrict some processing. Requests can be
              made through the contact page using the privacy topic. [Jurisdiction-specific rights to be
              confirmed.]
            </p>
          ),
        },
        {
          heading: '8. Changes to this policy',
          body: <p>We will publish changes on this page and note the date they take effect.</p>,
        },
      ]}
    />
  );
}
