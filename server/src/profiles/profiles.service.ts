import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Experience, MemberSkill, Profile, User } from '@prisma/client';
import { ProfileRepository } from './profiles.repository';
import type { AddExperienceDto, AddSkillDto, OnboardingDto, UpdateProfileDto, UpdateExperienceDto } from './dto/profiles.dto';

/** Profile fields other signed-in members may see. Sensitive account fields are never included. */
export interface ProfileView {
  username: string;
  displayName: string;
  biography: string | null;
  location: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  visibility: string;
}

/** A member's own profile including account names, skills and experiences. */
export interface OwnProfileView extends ProfileView {
  firstName: string;
  lastName: string;
  hasOnboarded: boolean;
  skills: MemberSkill[];
  experiences: Experience[];
}

const VISIBILITIES = ['PUBLIC', 'MEMBERS_ONLY', 'PRIVATE'] as const;

/**
 * Profile business rules: one-time onboarding, editing the member's own profile,
 * and managing skills and experiences. Visibility rules are enforced when reading.
 */
@Injectable()
export class ProfilesService {
  constructor(private readonly repository: ProfileRepository) {}

  /** Creates the member's profile. This is a one-time action; editing happens through PATCH. */
  async onboard(user: User, dto: OnboardingDto): Promise<OwnProfileView> {
    const existing = await this.repository.findProfileByUserId(user.id);
    if (existing) {
      throw new ConflictException('Your profile has already been created.');
    }
    if (await this.repository.findProfileByUsername(dto.username)) {
      throw new ConflictException('That username is already taken. Please choose another.');
    }

    await this.repository.createProfile({
      userId: user.id,
      username: dto.username,
      displayName: dto.displayName,
      biography: dto.biography,
      location: dto.location,
      visibility: dto.visibility,
    });
    return this.getOwnProfile(user.id);
  }

  /** Returns the signed-in member's own profile, including empty-state details. */
  async getOwnProfile(userId: string): Promise<OwnProfileView> {
    const { profile, skills, experiences } = await this.repository.getProfileWithRelations(userId);
    if (!profile) {
      throw new NotFoundException('No profile yet. Create your profile to continue.');
    }
    return {
      ...this.toProfileView(profile),
      firstName: '',
      lastName: '',
      hasOnboarded: true,
      skills,
      experiences,
    };
  }

  /** Returns a member's public or members-only profile by username, with skills and experiences. */
  async viewProfile(viewer: User, username: string): Promise<Omit<OwnProfileView, 'hasOnboarded'>> {
    const profile = await this.repository.findProfileByUsername(username);
    if (!profile) {
      throw new NotFoundException('No member with that username was found.');
    }
    if (profile.userId !== viewer.id && profile.visibility === 'PRIVATE') {
      throw new NotFoundException('No member with that username was found.');
    }
    const { skills, experiences } = await this.repository.getProfileWithRelations(profile.userId);
    return {
      ...this.toProfileView(profile),
      firstName: '',
      lastName: '',
      skills,
      experiences,
    };
  }

  /** Edits the signed-in member's profile. Fields left out stay unchanged. */
  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<OwnProfileView> {
    const profile = await this.repository.findProfileByUserId(userId);
    if (!profile) {
      throw new NotFoundException('No profile yet. Create your profile to continue.');
    }
    await this.repository.updateProfile(userId, {
      displayName: dto.displayName,
      biography: dto.biography,
      location: dto.location,
      avatarUrl: dto.avatarUrl,
      coverUrl: dto.coverUrl,
      visibility: dto.visibility,
    });
    return this.getOwnProfile(userId);
  }

  async addSkill(userId: string, dto: AddSkillDto): Promise<OwnProfileView> {
    await this.requireProfile(userId);
    const skill = await this.repository.findOrCreateSkill(dto.name);
    try {
      await this.repository.addMemberSkill(userId, skill.id, dto.proficiency);
    } catch {
      throw new ConflictException('You have already added this skill.');
    }
    return this.getOwnProfile(userId);
  }

  async removeSkill(userId: string, skillId: string): Promise<OwnProfileView> {
    await this.requireProfile(userId);
    await this.repository.removeMemberSkill(userId, skillId);
    return this.getOwnProfile(userId);
  }

  async addExperience(userId: string, dto: AddExperienceDto): Promise<OwnProfileView> {
    await this.requireProfile(userId);
    this.assertExperienceDates(dto.startDate, dto.endDate, dto.isCurrent ?? false);
    await this.repository.addExperience(userId, {
      title: dto.title,
      organization: dto.organization ?? null,
      description: dto.description ?? null,
      startDate: dto.startDate ? new Date(dto.startDate) : null,
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      isCurrent: dto.isCurrent ?? false,
    });
    return this.getOwnProfile(userId);
  }

  async updateExperience(userId: string, experienceId: string, dto: UpdateExperienceDto): Promise<OwnProfileView> {
    await this.requireProfile(userId);
    this.assertExperienceDates(dto.startDate, dto.endDate, dto.isCurrent ?? false);
    const updated = await this.repository.updateExperience(experienceId, userId, {
      title: dto.title,
      organization: dto.organization,
      description: dto.description,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      isCurrent: dto.isCurrent,
    });
    if (!updated) {
      throw new NotFoundException('That experience entry was not found.');
    }
    return this.getOwnProfile(userId);
  }

  async deleteExperience(userId: string, experienceId: string): Promise<OwnProfileView> {
    await this.requireProfile(userId);
    await this.repository.deleteExperience(experienceId, userId);
    return this.getOwnProfile(userId);
  }

  private async requireProfile(userId: string): Promise<Profile> {
    const profile = await this.repository.findProfileByUserId(userId);
    if (!profile) {
      throw new BadRequestException('Create your profile before adding details to it.');
    }
    return profile;
  }

  private assertExperienceDates(startDate?: string, endDate?: string, isCurrent?: boolean): void {
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      throw new BadRequestException('The end date cannot be before the start date.');
    }
    if (isCurrent && endDate) {
      throw new BadRequestException('A current role cannot have an end date.');
    }
  }

  private toProfileView(profile: Profile): ProfileView {
    if (!VISIBILITIES.includes(profile.visibility as (typeof VISIBILITIES)[number])) {
      throw new ConflictException('The profile visibility setting is not valid.');
    }
    return {
      username: profile.username,
      displayName: profile.displayName,
      biography: profile.biography,
      location: profile.location,
      avatarUrl: profile.avatarUrl,
      coverUrl: profile.coverUrl,
      visibility: profile.visibility,
    };
  }
}
