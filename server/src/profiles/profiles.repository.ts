import { Injectable } from '@nestjs/common';
import type { Experience, MemberSkill, Profile, Skill } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

export interface ProfileWithRelations {
  profile: Profile | null;
  skills: (MemberSkill & { skill: Skill })[];
  experiences: Experience[];
}

@Injectable()
export class ProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  findProfileByUserId(userId: string): Promise<Profile | null> {
    return this.prisma.profile.findUnique({ where: { userId } });
  }

  findProfileByUsername(username: string): Promise<Profile | null> {
    return this.prisma.profile.findUnique({ where: { username } });
  }

  createProfile(data: {
    userId: string;
    username: string;
    displayName: string;
    biography?: string;
    location?: string;
    visibility?: string;
  }): Promise<Profile> {
    return this.prisma.profile.create({
      data: {
        userId: data.userId,
        username: data.username,
        displayName: data.displayName,
        biography: data.biography ?? null,
        location: data.location ?? null,
        visibility: (data.visibility as 'PUBLIC' | 'MEMBERS_ONLY' | 'PRIVATE') ?? 'MEMBERS_ONLY',
      },
    });
  }

  updateProfile(userId: string, data: {
    displayName?: string;
    biography?: string | null;
    location?: string | null;
    avatarUrl?: string | null;
    coverUrl?: string | null;
    visibility?: string;
  }): Promise<Profile> {
    return this.prisma.profile.update({
      where: { userId },
      data: {
        ...data,
        visibility: data.visibility as 'PUBLIC' | 'MEMBERS_ONLY' | 'PRIVATE' | undefined,
      },
    });
  }

  async getProfileWithRelations(userId: string): Promise<ProfileWithRelations> {
    const [profile, skills, experiences] = await Promise.all([
      this.findProfileByUserId(userId),
      this.prisma.memberSkill.findMany({
        where: { userId },
        include: { skill: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.experience.findMany({
        where: { userId },
        orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
      }),
    ]);
    return { profile, skills, experiences };
  }

  findOrCreateSkill(name: string): Promise<Skill> {
    return this.prisma.skill.upsert({
      where: { name },
      create: { name },
      update: {},
    });
  }

  addMemberSkill(userId: string, skillId: string, proficiency: string): Promise<MemberSkill> {
    return this.prisma.memberSkill.create({
      data: { userId, skillId, proficiency: proficiency as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' },
    });
  }

  async removeMemberSkill(userId: string, skillId: string): Promise<void> {
    await this.prisma.memberSkill.delete({
      where: { userId_skillId: { userId, skillId } },
    });
  }

  addExperience(userId: string, data: {
    title: string;
    organization?: string | null;
    description?: string | null;
    startDate?: Date | null;
    endDate?: Date | null;
    isCurrent?: boolean;
  }): Promise<Experience> {
    return this.prisma.experience.create({
      data: {
        userId,
        title: data.title,
        organization: data.organization ?? null,
        description: data.description ?? null,
        startDate: data.startDate ?? null,
        endDate: data.endDate ?? null,
        isCurrent: data.isCurrent ?? false,
      },
    });
  }

  updateExperience(id: string, userId: string, data: {
    title?: string;
    organization?: string | null;
    description?: string | null;
    startDate?: Date | null;
    endDate?: Date | null;
    isCurrent?: boolean;
  }): Promise<Experience | null> {
    return this.prisma.experience.updateMany({
      where: { id, userId },
      data,
    }).then((r) => (r.count > 0 ? this.prisma.experience.findUnique({ where: { id } }) : null));
  }

  async deleteExperience(id: string, userId: string): Promise<void> {
    await this.prisma.experience.deleteMany({ where: { id, userId } });
  }
}
