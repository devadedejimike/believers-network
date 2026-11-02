import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ConsentType, UserStatus, type User } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { EmailService } from '../email/email.service';
import {
  EMAIL_RESEND_COOLDOWN_SECONDS,
  LOGIN_LOCKOUT,
  OTHER_DENOMINATION,
  POLICY_VERSIONS,
} from './auth.constants';
import { createOpaqueToken, hashPassword, hashToken, verifyPassword } from './auth.crypto';
import { AuthRepository } from './auth.repository';
import type { ChangeEmailDto, LoginDto, RegisterDto, ResetPasswordDto } from './dto/auth.dto';

/** The member details the account owner may see. Sensitive fields are never sent to anyone else. */
export interface MemberView {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  whatsappNumber: string;
  denomination: string;
  denominationOther: string | null;
  sex: string;
  christianJourney: string;
  role: string;
  status: UserStatus;
  emailVerified: boolean;
}

/** Result of a successful sign-in or refresh. The refresh token is set as a cookie by the controller. */
export interface AuthSession {
  accessToken: string;
  expiresIn: number;
  member: MemberView;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

/** Result of an action that may send email. sent is false when the provider did not accept the message. */
export interface EmailDeliveryResult {
  member: MemberView;
  verificationEmailSent: boolean;
  message: string;
}

const GENERIC_RESET_MESSAGE =
  'If an account exists for this email address, password reset instructions have been sent.';
const GENERIC_RESEND_MESSAGE =
  'If this address belongs to an account waiting for verification, a new verification link has been sent.';
const EMAIL_NOT_CONFIGURED_MESSAGE =
  'Email delivery is not set up yet, so this email cannot be sent. Please try again once the BELIEVERS NETWORK team has enabled email.';

/**
 * Authentication business rules: registration, email verification, sign-in with lockout,
 * refresh token rotation with reuse detection, password reset and sign-out.
 * Database work is delegated to AuthRepository; this class decides what is allowed.
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly appPublicUrl: string;
  private readonly accessTokenTtlSeconds: number;
  private readonly refreshTokenTtlDays: number;
  private readonly verificationTtlHours: number;
  private readonly resetTtlMinutes: number;
  private readonly accessTokenSecret: string;
  /**
   * A hash of a random password. Sign-in for an unknown email still runs one hash check against it,
   * so response times do not reveal which addresses have accounts.
   */
  private readonly dummyHash: Promise<string>;

  constructor(
    private readonly repository: AuthRepository,
    private readonly email: EmailService,
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.appPublicUrl = config.getOrThrow<string>('APP_PUBLIC_URL').replace(/\/$/, '');
    this.accessTokenTtlSeconds = config.get<number>('ACCESS_TOKEN_TTL_SECONDS', 900);
    this.refreshTokenTtlDays = config.get<number>('REFRESH_TOKEN_TTL_DAYS', 30);
    this.verificationTtlHours = config.get<number>('EMAIL_VERIFICATION_TTL_HOURS', 24);
    this.resetTtlMinutes = config.get<number>('PASSWORD_RESET_TTL_MINUTES', 60);
    this.accessTokenSecret = config.getOrThrow<string>('JWT_ACCESS_SECRET');
    this.dummyHash = hashPassword(randomUUID());
  }

  /**
   * Creates an unverified account. The password is hashed with Argon2id, the verification token is
   * stored only as a hash, and the email is sent if a provider is configured.
   */
  async register(dto: RegisterDto, userAgent: string | null): Promise<EmailDeliveryResult> {
    const existing = await this.repository.findUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email address already exists. Try signing in instead.');
    }

    const passwordHash = await hashPassword(dto.password);
    const verification = createOpaqueToken();
    const now = new Date();

    const user = await this.repository.createAccount({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      whatsappNumber: dto.whatsappNumber,
      denomination: dto.denomination,
      denominationOther: dto.denomination === OTHER_DENOMINATION ? (dto.denominationOther ?? null) : null,
      sex: dto.sex,
      christianJourney: dto.christianJourney,
      consents: [
        { type: ConsentType.TERMS, policyVersion: POLICY_VERSIONS.TERMS },
        { type: ConsentType.PRIVACY, policyVersion: POLICY_VERSIONS.PRIVACY },
        { type: ConsentType.COMMUNITY_GUIDELINES, policyVersion: POLICY_VERSIONS.COMMUNITY_GUIDELINES },
        { type: ConsentType.FOUNDATIONAL_BELIEFS, policyVersion: POLICY_VERSIONS.FOUNDATIONAL_BELIEFS },
      ],
      verification: { tokenHash: verification.hash, expiresAt: this.addHours(now, this.verificationTtlHours) },
    });

    await this.repository.recordAudit({
      actorId: user.id,
      action: 'auth.register',
      entityId: user.id,
      metadata: { userAgent: userAgent ?? 'unknown' },
    });

    const sent = await this.sendVerificationEmail(user.email, verification.token);
    return {
      member: this.toMemberView(user),
      verificationEmailSent: sent,
      message: sent
        ? 'Your account has been created. Check your email for a verification link.'
        : 'Your account has been created, but the verification email could not be sent because email delivery is not set up yet.',
    };
  }

  /**
   * Activates an account from a verification link. The token must exist, be unused and not expired.
   * Re-clicking a link for an already verified account is a success, not an error.
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    const row = await this.repository.findVerificationTokenByHash(hashToken(token));
    if (!row || row.usedAt) {
      throw new BadRequestException('This verification link is not valid. Request a new one from the sign-in page.');
    }

    const now = new Date();
    if (row.expiresAt <= now) {
      throw new GoneException('This verification link has expired. Request a new one from the sign-in page.');
    }

    const user = await this.repository.findUserById(row.userId);
    if (!user) {
      throw new BadRequestException('This verification link is not valid. Request a new one from the sign-in page.');
    }
    if (user.emailVerifiedAt) {
      return { message: 'Your email address is already verified. You can sign in.' };
    }
    if (user.status !== UserStatus.PENDING_VERIFICATION) {
      throw new ForbiddenException('This account cannot be verified. Please contact the BELIEVERS NETWORK team.');
    }

    const claimed = await this.repository.consumeVerificationToken(row.id, user.id, now);
    if (!claimed) {
      throw new BadRequestException('This verification link has already been used. You can sign in.');
    }

    await this.repository.recordAudit({ actorId: user.id, action: 'auth.email_verified', entityId: user.id });
    return { message: 'Your email address is verified. You can now sign in.' };
  }

  /**
   * Sends a fresh verification link to an unverified account. Responses are generic for unknown
   * addresses so the endpoint cannot be used to discover accounts.
   */
  async resendVerification(email: string): Promise<{ message: string }> {
    this.assertEmailConfigured();

    const user = await this.repository.findUserByEmail(email);
    if (!user || user.emailVerifiedAt || user.status !== UserStatus.PENDING_VERIFICATION) {
      return { message: GENERIC_RESEND_MESSAGE };
    }

    const now = new Date();
    const latest = await this.repository.latestVerificationTokenAt(user.id);
    if (latest && this.secondsBetween(latest, now) < EMAIL_RESEND_COOLDOWN_SECONDS) {
      return { message: GENERIC_RESEND_MESSAGE };
    }

    await this.repository.invalidateVerificationTokens(user.id, now);
    const verification = createOpaqueToken();
    await this.repository.createVerificationToken(
      user.id,
      verification.hash,
      this.addHours(now, this.verificationTtlHours),
    );

    if (!(await this.sendVerificationEmail(user.email, verification.token))) {
      throw new ServiceUnavailableException('The email could not be sent right now. Please try again shortly.');
    }
    return { message: GENERIC_RESEND_MESSAGE };
  }

  /** Lets a signed-in member correct a mistyped address, only before the address has been verified. */
  async changeUnverifiedEmail(userId: string, dto: ChangeEmailDto): Promise<EmailDeliveryResult> {
    const user = await this.requireUser(userId);
    if (user.emailVerifiedAt || user.status !== UserStatus.PENDING_VERIFICATION) {
      throw new ConflictException('This email address has already been verified and cannot be changed here.');
    }
    if (dto.email === user.email) {
      throw new BadRequestException('This is already your email address.');
    }
    if (await this.repository.findUserByEmail(dto.email)) {
      throw new ConflictException('An account with this email address already exists.');
    }

    const now = new Date();
    const verification = createOpaqueToken();
    await this.repository.changeUnverifiedEmail(
      user.id,
      dto.email,
      { tokenHash: verification.hash, expiresAt: this.addHours(now, this.verificationTtlHours) },
      now,
    );

    const updated = await this.requireUser(user.id);
    const sent = await this.sendVerificationEmail(updated.email, verification.token);
    return {
      member: this.toMemberView(updated),
      verificationEmailSent: sent,
      message: sent
        ? 'Your email address has been updated and a new verification link has been sent.'
        : 'Your email address has been updated, but the verification email could not be sent because email delivery is not set up yet.',
    };
  }

  /**
   * Checks the password and starts a session. Failed attempts are counted per account, and the account
   * is locked for a period after too many failures.
   */
  async login(dto: LoginDto, userAgent: string | null): Promise<AuthSession> {
    const user = await this.repository.findUserByEmail(dto.email);
    if (!user) {
      await verifyPassword(await this.dummyHash, dto.password);
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      throw new HttpException(
        `Too many failed sign-in attempts. Please try again in ${LOGIN_LOCKOUT.lockoutMinutes} minutes.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const passwordMatches = await verifyPassword(user.passwordHash, dto.password);
    if (!passwordMatches) {
      await this.repository.recordFailedLogin(
        user.id,
        LOGIN_LOCKOUT.maxFailedAttempts,
        this.addMinutes(now, LOGIN_LOCKOUT.lockoutMinutes),
      );
      await this.repository.recordAudit({
        actorId: null,
        action: 'auth.login_failed',
        entityId: user.id,
        metadata: { userAgent: userAgent ?? 'unknown' },
      });
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    if (user.status === UserStatus.SUSPENDED || user.status === UserStatus.DELETED) {
      throw new ForbiddenException('This account cannot sign in. Please contact the BELIEVERS NETWORK team.');
    }

    await this.repository.clearLoginFailures(user.id);
    await this.repository.recordAudit({ actorId: user.id, action: 'auth.login', entityId: user.id });
    return this.startSession(user, userAgent);
  }

  /**
   * Exchanges a refresh token for a new access token and a new refresh token. The old refresh token
   * is retired. If a retired token is presented again, every session of that member is revoked,
   * because the token was probably copied.
   */
  async refresh(refreshToken: string | undefined, userAgent: string | null): Promise<AuthSession> {
    const invalid = new UnauthorizedException('Your session has ended. Please sign in again.');
    if (!refreshToken) {
      throw invalid;
    }

    const session = await this.repository.findSessionByRefreshHash(hashToken(refreshToken));
    if (!session) {
      throw invalid;
    }

    const now = new Date();
    if (session.revokedAt) {
      if (session.replacedById) {
        await this.repository.revokeAllSessions(session.userId, now);
        await this.repository.recordAudit({
          actorId: session.userId,
          action: 'auth.refresh_reuse_detected',
          entityId: session.userId,
        });
      }
      throw invalid;
    }

    if (session.expiresAt <= now) {
      throw invalid;
    }

    const user = session.user;
    if (user.status === UserStatus.SUSPENDED || user.status === UserStatus.DELETED) {
      await this.repository.revokeSession(session.id, now);
      throw invalid;
    }

    const next = createOpaqueToken();
    const nextId = randomUUID();
    const rotated = await this.repository.rotateSession(
      session.id,
      {
        id: nextId,
        userId: user.id,
        refreshTokenHash: next.hash,
        expiresAt: this.addDays(now, this.refreshTokenTtlDays),
        userAgent: userAgent?.slice(0, 255) ?? null,
      },
      now,
    );
    if (!rotated) {
      throw invalid;
    }

    return {
      accessToken: await this.signAccessToken(user.id),
      expiresIn: this.accessTokenTtlSeconds,
      member: this.toMemberView(user),
      refreshToken: next.token,
      refreshTokenExpiresAt: this.addDays(now, this.refreshTokenTtlDays),
    };
  }

  /** Ends the session that owns this refresh token. Unknown or missing tokens are ignored. */
  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }
    const session = await this.repository.findSessionByRefreshHash(hashToken(refreshToken));
    if (session) {
      await this.repository.revokeSession(session.id, new Date());
      await this.repository.recordAudit({ actorId: session.userId, action: 'auth.logout', entityId: session.userId });
    }
  }

  /**
   * Sends a password reset link. The response is the same whether or not the address has an account,
   * so the endpoint cannot be used to discover members.
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    this.assertEmailConfigured();

    const user = await this.repository.findUserByEmail(email);
    if (!user || user.status === UserStatus.DELETED) {
      return { message: GENERIC_RESET_MESSAGE };
    }

    const now = new Date();
    const latest = await this.repository.latestResetTokenAt(user.id);
    if (latest && this.secondsBetween(latest, now) < EMAIL_RESEND_COOLDOWN_SECONDS) {
      return { message: GENERIC_RESET_MESSAGE };
    }

    const reset = createOpaqueToken();
    await this.repository.createResetToken(user.id, reset.hash, this.addMinutes(now, this.resetTtlMinutes), now);

    const link = `${this.appPublicUrl}/reset-password?token=${encodeURIComponent(reset.token)}`;
    const sent = await this.email.send({
      to: user.email,
      subject: 'Reset your BELIEVERS NETWORK password',
      text: `We received a request to reset your password. Open this link within ${this.resetTtlMinutes} minutes to choose a new password:\n\n${link}\n\nIf you did not ask for this, you can ignore this email. Your password will not change.`,
    });
    if (!sent) {
      this.logger.warn('Password reset email was not delivered');
    }
    return { message: GENERIC_RESET_MESSAGE };
  }

  /**
   * Sets a new password from a reset link. The token is single use and expires. Every existing
   * session is ended so anyone who knew the old password is signed out.
   */
  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const invalid = new BadRequestException('This reset link is not valid. Request a new one.');
    const row = await this.repository.findResetTokenByHash(hashToken(dto.token));
    if (!row || row.usedAt) {
      throw invalid;
    }

    const now = new Date();
    if (row.expiresAt <= now) {
      throw new GoneException('This reset link has expired. Request a new one.');
    }

    const user = await this.repository.findUserById(row.userId);
    if (!user || user.status === UserStatus.DELETED) {
      throw invalid;
    }

    const passwordHash = await hashPassword(dto.password);
    const claimed = await this.repository.consumeResetToken(row.id, user.id, passwordHash, now);
    if (!claimed) {
      throw invalid;
    }

    await this.repository.recordAudit({ actorId: user.id, action: 'auth.password_reset', entityId: user.id });
    return { message: 'Your password has been reset. Please sign in with your new password.' };
  }

  /** Returns the signed-in member's own details. */
  async currentMember(userId: string): Promise<MemberView> {
    return this.toMemberView(await this.requireUser(userId));
  }

  /**
   * Checks a bearer access token and returns the member it belongs to. Suspended or deleted
   * members are refused even if their token has not expired yet.
   */
  async authenticateAccessToken(token: string): Promise<User> {
    let subject: string;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        secret: this.accessTokenSecret,
      });
      subject = payload.sub;
    } catch {
      throw new UnauthorizedException('Your session has ended. Please sign in again.');
    }

    const user = await this.repository.findUserById(subject);
    if (!user || user.status === UserStatus.SUSPENDED || user.status === UserStatus.DELETED) {
      throw new UnauthorizedException('Your session has ended. Please sign in again.');
    }
    return user;
  }

  /** Creates a session for an authenticated member and returns its tokens. */
  private async startSession(user: User, userAgent: string | null): Promise<AuthSession> {
    const refresh = createOpaqueToken();
    const now = new Date();
    const expiresAt = this.addDays(now, this.refreshTokenTtlDays);
    await this.repository.createSession({
      id: randomUUID(),
      userId: user.id,
      refreshTokenHash: refresh.hash,
      expiresAt,
      userAgent: userAgent?.slice(0, 255) ?? null,
    });

    return {
      accessToken: await this.signAccessToken(user.id),
      expiresIn: this.accessTokenTtlSeconds,
      member: this.toMemberView(user),
      refreshToken: refresh.token,
      refreshTokenExpiresAt: expiresAt,
    };
  }

  private signAccessToken(userId: string): Promise<string> {
    return this.jwt.signAsync({ sub: userId }, {
      secret: this.accessTokenSecret,
      expiresIn: this.accessTokenTtlSeconds,
    });
  }

  private async requireUser(userId: string): Promise<User> {
    const user = await this.repository.findUserById(userId);
    if (!user) {
      throw new UnauthorizedException('Your session has ended. Please sign in again.');
    }
    return user;
  }

  /** Sends the verification link. Returns false when the provider did not accept the message. */
  private sendVerificationEmail(to: string, token: string): Promise<boolean> {
    const link = `${this.appPublicUrl}/verify-email?token=${encodeURIComponent(token)}`;
    return this.email.send({
      to,
      subject: 'Verify your BELIEVERS NETWORK email address',
      text: `Welcome to BELIEVERS NETWORK. Open this link within ${this.verificationTtlHours} hours to verify your email address:\n\n${link}\n\nIf you did not create an account, you can ignore this email.`,
    });
  }

  private assertEmailConfigured(): void {
    if (!this.email.isConfigured()) {
      throw new ServiceUnavailableException(EMAIL_NOT_CONFIGURED_MESSAGE);
    }
  }

  /** Maps a database record to the fields the account owner may see. */
  toMemberView(user: User): MemberView {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      whatsappNumber: user.whatsappNumber,
      denomination: user.denomination,
      denominationOther: user.denominationOther,
      sex: user.sex,
      christianJourney: user.christianJourney,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerifiedAt !== null,
    };
  }

  private addMinutes(date: Date, minutes: number): Date {
    return new Date(date.getTime() + minutes * 60_000);
  }

  private addHours(date: Date, hours: number): Date {
    return new Date(date.getTime() + hours * 3_600_000);
  }

  private addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * 86_400_000);
  }

  private secondsBetween(earlier: Date, later: Date): number {
    return (later.getTime() - earlier.getTime()) / 1000;
  }
}
