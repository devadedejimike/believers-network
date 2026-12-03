import { z } from 'zod';

const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const onboardingSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Use at least 3 characters.')
    .max(30, 'Use no more than 30 characters.')
    .regex(USERNAME_PATTERN, 'Only lowercase letters, numbers and underscores.'),
  displayName: z
    .string()
    .trim()
    .min(1, 'Enter the name members will see on your profile.')
    .max(120, 'Keep this under 120 characters.'),
  biography: z.string().trim().max(1000, 'Keep your story under 1000 characters.'),
  location: z.string().trim().max(120, 'Keep this under 120 characters.'),
  visibility: z.enum(['PUBLIC', 'MEMBERS_ONLY', 'PRIVATE']),
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export const editProfileSchema = onboardingSchema.omit({ username: true });
export type EditProfileFormValues = z.infer<typeof editProfileSchema>;

export const skillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a skill.')
    .max(80, 'Keep this under 80 characters.'),
  proficiency: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
});

export type SkillFormValues = z.infer<typeof skillSchema>;

export const experienceSchema = z
  .object({
    title: z.string().trim().min(1, 'Enter a title.').max(120, 'Keep this under 120 characters.'),
    organization: z.string().trim().max(120, 'Keep this under 120 characters.'),
    description: z.string().trim().max(2000, 'Keep this under 2000 characters.'),
    startDate: z.string(),
    endDate: z.string(),
    isCurrent: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.startDate && values.endDate && values.endDate < values.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'The end date cannot be before the start date.',
      });
    }
    if (values.isCurrent && values.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'A current role cannot have an end date.',
      });
    }
  });

export type ExperienceFormValues = z.infer<typeof experienceSchema>;
