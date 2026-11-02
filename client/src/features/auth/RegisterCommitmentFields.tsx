import { useFormContext } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FieldError } from '@/components/ui/FormAlert';
import { choiceClass } from '@/components/ui/formStyles';
import { CHRISTIAN_JOURNEY_OPTIONS } from './authConstants';
import type { RegisterFormValues } from './authSchemas';

const checkboxClass = 'mt-0.5 h-4 w-4 shrink-0 accent-brand-green';

/** Foundational beliefs, spiritual journey and the agreements a member must accept to join. */
export function RegisterCommitmentFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();

  return (
    <div className="space-y-10">
      <section aria-labelledby="register-beliefs-heading" className="rounded-2xl bg-surface-muted p-6">
        <h2 id="register-beliefs-heading" className="text-lg font-semibold leading-[1.2] text-ink">
          Built on shared foundations
        </h2>
        <p className="mt-2 inline-block rounded-full border border-line bg-canvas px-3 py-1 text-xs font-semibold text-ink">
          Draft wording: not yet approved
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          BELIEVERS NETWORK is a community for Christians who want to grow in their faith, serve their city and
          connect with others in their industry. Membership is for people who share these foundations and who
          commit to honouring them in how they speak and act within the network.
        </p>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink-muted">
          <li>Jesus Christ is Lord, and the Bible is our final authority for faith and life.</li>
          <li>We value honest, respectful conversation and do not tolerate harassment or abuse.</li>
          <li>We gather to build one another up, not to advance division or personal gain.</li>
        </ul>
        <label className={`${choiceClass} mt-6`}>
          <input
            type="checkbox"
            aria-invalid={errors.acceptFoundationalBeliefs ? 'true' : 'false'}
            className={checkboxClass}
            {...register('acceptFoundationalBeliefs')}
          />
          <span>I affirm the foundational identity and beliefs of BELIEVERS NETWORK.</span>
        </label>
        <FieldError id="register-beliefs-error" message={errors.acceptFoundationalBeliefs?.message} />
      </section>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Which statement describes you?</legend>
        <div className="mt-3 grid gap-3">
          {CHRISTIAN_JOURNEY_OPTIONS.map((option) => (
            <label key={option.value} className={choiceClass}>
              <input type="radio" value={option.value} className="mt-0.5 h-4 w-4 accent-brand-green" {...register('christianJourney')} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <FieldError id="register-journey-error" message={errors.christianJourney?.message} />
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-ink">Agreements</legend>
        <label className={choiceClass}>
          <input type="checkbox" className={checkboxClass} {...register('acceptTerms')} />
          <span>
            I have read and agree to the{' '}
            <Link to="/terms" target="_blank" rel="noreferrer" className="font-semibold text-brand-green underline-offset-4 hover:underline">
              Terms of Use
            </Link>
            .
          </span>
        </label>
        <label className={choiceClass}>
          <input type="checkbox" className={checkboxClass} {...register('acceptPrivacy')} />
          <span>
            I have read the{' '}
            <Link to="/privacy-policy" target="_blank" rel="noreferrer" className="font-semibold text-brand-green underline-offset-4 hover:underline">
              Privacy Policy
            </Link>{' '}
            and understand how my information is used.
          </span>
        </label>
        <label className={choiceClass}>
          <input type="checkbox" className={checkboxClass} {...register('acceptCommunityGuidelines')} />
          <span>
            I agree to the{' '}
            <Link to="/community-guidelines" target="_blank" rel="noreferrer" className="font-semibold text-brand-green underline-offset-4 hover:underline">
              Community Guidelines
            </Link>
            .
          </span>
        </label>
        <FieldError id="register-agreements-error" message={errors.acceptTerms?.message ?? errors.acceptPrivacy?.message ?? errors.acceptCommunityGuidelines?.message} />
      </fieldset>
    </div>
  );
}
