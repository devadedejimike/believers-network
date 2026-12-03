import { apiRequest } from '@/lib/api';

/** Profile details the signed-in member sees on their own profile. */
export interface ProfileView {
  username: string;
  displayName: string;
  biography: string | null;
  location: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  visibility: 'PUBLIC' | 'MEMBERS_ONLY' | 'PRIVATE';
}

export interface SkillView {
  id: string;
  skill: { id: string; name: string };
  proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
}

export interface ExperienceView {
  id: string;
  title: string;
  organization: string | null;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
}

export interface OwnProfileView extends ProfileView {
  skills: SkillView[];
  experiences: ExperienceView[];
}

export interface OnboardingValues {
  username: string;
  displayName: string;
  biography: string;
  location: string;
  visibility: 'PUBLIC' | 'MEMBERS_ONLY' | 'PRIVATE';
}

export interface ExperienceValues {
  title: string;
  organization: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

function bearer(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

export function createProfile(accessToken: string, values: OnboardingValues) {
  return apiRequest<OwnProfileView>('/profiles/me', {
    method: 'POST',
    headers: bearer(accessToken),
    body: JSON.stringify(values),
  });
}

export function fetchOwnProfile(accessToken: string) {
  return apiRequest<OwnProfileView>('/profiles/me', { headers: bearer(accessToken) });
}

export function fetchMemberProfile(accessToken: string, username: string) {
  return apiRequest<OwnProfileView>(`/profiles/${encodeURIComponent(username)}`, {
    headers: bearer(accessToken),
  });
}

export function updateProfile(accessToken: string, values: Partial<OnboardingValues>) {
  return apiRequest<OwnProfileView>('/profiles/me', {
    method: 'PATCH',
    headers: bearer(accessToken),
    body: JSON.stringify(values),
  });
}

export function addSkill(accessToken: string, name: string, proficiency: SkillView['proficiency']) {
  return apiRequest<OwnProfileView>('/profiles/me/skills', {
    method: 'POST',
    headers: bearer(accessToken),
    body: JSON.stringify({ name, proficiency }),
  });
}

export function removeSkill(accessToken: string, skillId: string) {
  return apiRequest<OwnProfileView>(`/profiles/me/skills/${encodeURIComponent(skillId)}`, {
    method: 'DELETE',
    headers: bearer(accessToken),
  });
}

export function addExperience(accessToken: string, values: ExperienceValues) {
  return apiRequest<OwnProfileView>('/profiles/me/experiences', {
    method: 'POST',
    headers: bearer(accessToken),
    body: JSON.stringify(values),
  });
}

export function updateExperience(accessToken: string, experienceId: string, values: ExperienceValues) {
  return apiRequest<OwnProfileView>(`/profiles/me/experiences/${encodeURIComponent(experienceId)}`, {
    method: 'PATCH',
    headers: bearer(accessToken),
    body: JSON.stringify(values),
  });
}

export function deleteExperience(accessToken: string, experienceId: string) {
  return apiRequest<OwnProfileView>(`/profiles/me/experiences/${encodeURIComponent(experienceId)}`, {
    method: 'DELETE',
    headers: bearer(accessToken),
  });
}
