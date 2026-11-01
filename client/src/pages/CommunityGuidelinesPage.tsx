import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { LegalDocument } from '@/components/legal/LegalDocument';

/** Community Guidelines: expected behaviour and the activities that are prohibited. */
export function CommunityGuidelinesPage() {
  useDocumentMeta(
    'Community Guidelines | BELIEVERS NETWORK',
    'The behaviour expected of BELIEVERS NETWORK members and the activities that are not allowed.',
  );

  return (
    <LegalDocument
      eyebrow="Community guidelines"
      title="How we treat one another"
      lead="BELIEVERS NETWORK is a community of believers. We expect honesty, humility, respect and integrity in every conversation, group and direct message."
      sections={[
        {
          heading: 'Expected behaviour',
          body: (
            <ul>
              <li>Speak with grace, truth and respect, even when you disagree.</li>
              <li>Respect the convictions of believers from other denominations and backgrounds.</li>
              <li>Use your gifts and experience to encourage and serve others.</li>
              <li>Keep confidences shared with you in mentoring or private conversations.</li>
            </ul>
          ),
        },
        {
          heading: 'Prohibited activities',
          body: (
            <ul>
              <li><strong className="text-ink">Harassment:</strong> repeated, unwanted or abusive contact, threats or intimidation.</li>
              <li><strong className="text-ink">Impersonation:</strong> pretending to be another person, a leader or an organisation.</li>
              <li><strong className="text-ink">Fraud:</strong> misleading others for money, position or advantage, including false opportunities.</li>
              <li><strong className="text-ink">Spam:</strong> repeated unsolicited promotion, or mass messaging of members.</li>
              <li><strong className="text-ink">Abuse of authority:</strong> using an executive or leadership position for personal gain or to silence others.</li>
              <li><strong className="text-ink">Malicious content:</strong> malware, phishing links, hateful material or sexually explicit content.</li>
              <li><strong className="text-ink">Exposing private information:</strong> sharing another member's personal details or private messages without consent.</li>
            </ul>
          ),
        },
        {
          heading: 'Reporting and enforcement',
          body: (
            <p>
              Members can report content or behaviour that breaks these guidelines. Reports are reviewed
              and may lead to warnings, content removal, restricted features or suspension. [Enforcement
              procedure and appeal route to be confirmed.]
            </p>
          ),
        },
      ]}
    />
  );
}
