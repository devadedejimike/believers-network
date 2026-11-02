import { Injectable } from '@nestjs/common';
import type { ChristianJourney, ConsentType, Sex, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

/** Fields needed to create a new member account together with its first consent records. */
export interface NewAccount {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  whatsappNumber: string;
  denomination: string;
  denominationOther: string | null;
  sex: Sex;
  christianJourney: ChristianJourney;
  consents: { type: ConsentType; policyVersion: string }[];
  verification: { tokenHash: string; expiresAt: Date };
}

/** Data for a new login session. The refresh token itself is never stored, only its hash. */
export interface NewSession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  userAgent: string | null;
}

/**
 * Database access for accounts, tokens and sessions. Services call these methods;
 * nothing else in the application queries these tables.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  /** Creates the account, its consent records and its first verification token in one transaction. */
  createAccount(data: NewAccount): Promise<User> {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash: data.passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          whatsappNumber: data.whatsappNumber,
          denomination: data.denomination,
          denominationOther: data.denominationOther,
          sex: data.sex,
          christianJourney: data.christianJourney,
        },
      });
      await tx.consentRecord.createMany({
        data: data.consents.map((consent) => ({
          userId: user.id,
          type: consent.type,
          granted: true,
          policyVersion: consent.policyVersion,
        })),
      });
      await tx.emailVerificationToken.create({
        data: { userId: user.id, ...data.verification },
      });
      return user;
    });
  }

  /** Creation time of the newest verification token, used for the resend cooldown. */
  async latestVerificationTokenAt(userId: string): Promise<Date | null> {
    const token = await this.prisma.emailVerificationToken.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    return token?.createdAt ?? null;
  }

  /** Marks outstanding verification tokens as used so only the newest link works. */
  async invalidateVerificationTokens(userId: string, now: Date): Promise<void> {
    await this.prisma.emailVerificationToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: now },
    });
  }

  async createVerificationToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.prisma.emailVerificationToken.create({ data: { userId, tokenHash, expiresAt } });
  }

  findVerificationTokenByHash(tokenHash: string) {
    return this.prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
  }

  /**
   * Consumes a verification token and activates the account. The conditional update means
   * two simultaneous clicks on the same link cannot both succeed.
   */
  consumeVerificationToken(tokenId: string, userId: string, now: Date): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const claimed = await tx.emailVerificationToken.updateMany({
        where: { id: tokenId, usedAt: null },
        data: { usedAt: now },
      });
      if (claimed.count === 0) {
        return false;
      }
      await tx.user.update({
        where: { id: userId },
        data: { emailVerifiedAt: now, status: 'ACTIVE' },
      });
      return true;
    });
  }

  /** Changes the address on an account that has not yet verified it and invalidates old links. */
  changeUnverifiedEmail(
    userId: string,
    newEmail: string,
    token: { tokenHash: string; expiresAt: Date },
    now: Date,
  ): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.emailVerificationToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.user.update({ where: { id: userId }, data: { email: newEmail } });
      await tx.emailVerificationToken.create({ data: { userId, ...token } });
    });
  }

  async latestResetTokenAt(userId: string): Promise<Date | null> {
    const token = await this.prisma.passwordResetToken.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    return token?.createdAt ?? null;
  }

  /** Creates a reset token and voids any earlier unused ones. */
  createResetToken(userId: string, tokenHash: string, expiresAt: Date, now: Date): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.create({ data: { userId, tokenHash, expiresAt } });
    });
  }

  findResetTokenByHash(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  }

  /**
   * Uses a reset token: sets the new password, clears any lockout and ends every existing session.
   * Returns false if another request already used the token.
   */
  consumeResetToken(tokenId: string, userId: string, passwordHash: string, now: Date): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: tokenId, usedAt: null },
        data: { usedAt: now },
      });
      if (claimed.count === 0) {
        return false;
      }
      await tx.user.update({
        where: { id: userId },
        data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
      });
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      });
      return true;
    });
  }

  /** Records a failed sign-in and locks the account once the limit is reached. */
  async recordFailedLogin(userId: string, maxAttempts: number, lockedUntil: Date): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { failedLoginCount: { increment: 1 } },
        select: { failedLoginCount: true },
      });
      if (user.failedLoginCount >= maxAttempts) {
        await tx.user.update({
          where: { id: userId },
          data: { failedLoginCount: 0, lockedUntil },
        });
      }
    });
  }

  async clearLoginFailures(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
  }

  createSession(data: NewSession) {
    return this.prisma.session.create({ data });
  }

  findSessionByRefreshHash(refreshTokenHash: string) {
    return this.prisma.session.findUnique({
      where: { refreshTokenHash },
      include: { user: true },
    });
  }

  /**
   * Replaces a session with a new one. The old session is revoked only if it was still active,
   * so a refresh token can be exchanged at most once. Returns false if it was already used.
   */
  rotateSession(oldSessionId: string, next: NewSession, now: Date): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.session.updateMany({
        where: { id: oldSessionId, revokedAt: null },
        data: { revokedAt: now, replacedById: next.id },
      });
      if (revoked.count === 0) {
        return false;
      }
      await tx.session.create({ data: next });
      return true;
    });
  }

  async revokeSession(sessionId: string, now: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  async revokeAllSessions(userId: string, now: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  /** Appends a security event to the audit trail. Entries are never edited afterwards. */
  async recordAudit(entry: { actorId: string | null; action: string; entityId: string; metadata?: Record<string, string> }): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorId: entry.actorId,
        action: entry.action,
        entityType: 'User',
        entityId: entry.entityId,
        metadata: entry.metadata,
      },
    });
  }
}
