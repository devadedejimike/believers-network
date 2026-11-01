import {
  Building2,
  Cpu,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Landmark,
  Scale,
  Sprout,
  Store,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/** A formal industry community described on the public Communities page. */
export interface IndustryCommunity {
  name: string;
  focus: string;
  Icon: LucideIcon;
}

// Industry communities are informational on the public site. Member lists stay private.
export const INDUSTRY_COMMUNITIES: IndustryCommunity[] = [
  {
    name: 'Believers in Technology',
    focus: 'Software, data, engineering of digital products and the ethical use of technology.',
    Icon: Cpu,
  },
  {
    name: 'Believers in Commerce',
    focus: 'Trade, retail, entrepreneurship and the stewardship of business.',
    Icon: Store,
  },
  {
    name: 'Believers in Finance',
    focus: 'Banking, investment, accounting and the wise management of resources.',
    Icon: Landmark,
  },
  {
    name: 'Believers in Healthcare',
    focus: 'Medicine, nursing, public health and caring for the body and the wider community.',
    Icon: HeartPulse,
  },
  {
    name: 'Believers in Education',
    focus: 'Teaching, research, training and the formation of the next generation.',
    Icon: GraduationCap,
  },
  {
    name: 'Believers in Media',
    focus: 'Journalism, creative arts, broadcasting and responsible communication.',
    Icon: Clapperboard,
  },
  {
    name: 'Believers in Law',
    focus: 'Legal practice, justice, advocacy and the rule of law.',
    Icon: Scale,
  },
  {
    name: 'Believers in Agriculture',
    focus: 'Farming, food systems, land stewardship and rural development.',
    Icon: Sprout,
  },
  {
    name: 'Believers in Engineering',
    focus: 'Construction, infrastructure, manufacturing and applied design.',
    Icon: Wrench,
  },
  {
    name: 'Believers in Governance',
    focus: 'Public service, policy, civic leadership and accountable institutions.',
    Icon: Building2,
  },
];
