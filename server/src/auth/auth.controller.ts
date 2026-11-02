import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { REFRESH_COOKIE_NAME, REFRESH_COOKIE_PATH } from './auth.constants';
import { AccessTokenGuard, type AuthenticatedRequest } from './access-token.guard';
import { readCookie } from './cookies';
import { AuthService, type AuthSession, type EmailDeliveryResult, type MemberView } from './auth.service';
import { ChangeEmailDto, EmailOnlyDto, LoginDto, RegisterDto, ResetPasswordDto, VerifyEmailDto } from './dto/auth.dto';

const HOUR_MS = 60 * 60 * 1000;
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

/** Body returned by sign-in and token refresh. The refresh token is never included here. */
interface SessionResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  member: MemberView;
}

/**
 * HTTP layer for accounts and sessions. Each handler reads the request, calls AuthService and
 * shapes the response. Cookie handling lives here because it is part of HTTP, not business rules.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @ApiOperation({ summary: 'Create an unverified member account and send a verification email' })
  @ApiCreatedResponse({ description: 'Account created. Check verificationEmailSent to see whether the email went out.' })
  @ApiConflictResponse({ description: 'An account with this email already exists.' })
  register(@Body() dto: RegisterDto, @Headers('user-agent') userAgent?: string): Promise<EmailDeliveryResult> {
    return this.authService.register(dto, userAgent ?? null);
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: FIFTEEN_MINUTES_MS } })
  @ApiOperation({ summary: 'Verify an email address with the token from the verification link' })
  @ApiOkResponse({ description: 'Email verified.' })
  verifyEmail(@Body() dto: VerifyEmailDto): Promise<{ message: string }> {
    return this.authService.verifyEmail(dto.token);
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @ApiOperation({ summary: 'Send a new verification link to an unverified account' })
  @ApiOkResponse({ description: 'Generic confirmation. Returned for unknown addresses too.' })
  resendVerification(@Body() dto: EmailOnlyDto): Promise<{ message: string }> {
    return this.authService.resendVerification(dto.email);
  }

  @Patch('email')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @ApiOperation({ summary: 'Correct the email address of an account that is not yet verified' })
  @ApiOkResponse({ description: 'Address updated and a new verification link sent if email delivery is configured.' })
  @ApiConflictResponse({ description: 'The address is already verified or in use.' })
  changeEmail(@Req() request: AuthenticatedRequest, @Body() dto: ChangeEmailDto): Promise<EmailDeliveryResult> {
    return this.authService.changeUnverifiedEmail(request.authUser.id, dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: FIFTEEN_MINUTES_MS } })
  @ApiOperation({ summary: 'Sign in. Returns an access token and sets the refresh cookie' })
  @ApiOkResponse({ description: 'Signed in.' })
  @ApiUnauthorizedResponse({ description: 'Email or password is incorrect.' })
  @ApiTooManyRequestsResponse({ description: 'Too many failed attempts. The account is temporarily locked.' })
  async login(
    @Body() dto: LoginDto,
    @Headers('user-agent') userAgent: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionResponse> {
    const session = await this.authService.login(dto, userAgent ?? null);
    this.setRefreshCookie(response, session);
    return this.toSessionResponse(session);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 60, ttl: FIFTEEN_MINUTES_MS } })
  @ApiOperation({ summary: 'Exchange the refresh cookie for a new access token. The refresh token is rotated' })
  @ApiOkResponse({ description: 'New access token issued and refresh cookie rotated.' })
  @ApiUnauthorizedResponse({ description: 'The session has ended. Sign in again.' })
  async refresh(
    @Req() request: Request,
    @Headers('user-agent') userAgent: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionResponse> {
    const session = await this.authService.refresh(readCookie(request, REFRESH_COOKIE_NAME), userAgent ?? null);
    this.setRefreshCookie(response, session);
    return this.toSessionResponse(session);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 30, ttl: FIFTEEN_MINUTES_MS } })
  @ApiOperation({ summary: 'End the current session and clear the refresh cookie' })
  @ApiNoContentResponse({ description: 'Signed out.' })
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.authService.logout(readCookie(request, REFRESH_COOKIE_NAME));
    response.clearCookie(REFRESH_COOKIE_NAME, this.refreshCookieOptions());
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 5, ttl: HOUR_MS } })
  @ApiOperation({ summary: 'Send a password reset link if the address has an account' })
  @ApiOkResponse({ description: 'Generic confirmation. Returned whether or not the address has an account.' })
  forgotPassword(@Body() dto: EmailOnlyDto): Promise<{ message: string }> {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: HOUR_MS } })
  @ApiOperation({ summary: 'Set a new password using a reset token. Ends all existing sessions' })
  @ApiOkResponse({ description: 'Password changed.' })
  resetPassword(@Body() dto: ResetPasswordDto): Promise<{ message: string }> {
    return this.authService.resetPassword(dto);
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return the signed-in member' })
  @ApiOkResponse({ description: 'The signed-in member.' })
  @ApiUnauthorizedResponse({ description: 'Not signed in or session ended.' })
  me(@Req() request: AuthenticatedRequest): Promise<MemberView> {
    return this.authService.currentMember(request.authUser.id);
  }

  private setRefreshCookie(response: Response, session: AuthSession): void {
    response.cookie(REFRESH_COOKIE_NAME, session.refreshToken, {
      ...this.refreshCookieOptions(),
      maxAge: Math.max(0, session.refreshTokenExpiresAt.getTime() - Date.now()),
    });
  }

  /**
   * httpOnly keeps the refresh token away from page scripts. Secure is required in production
   * and whenever SameSite is "none". The path limits the cookie to the auth routes.
   */
  private refreshCookieOptions() {
    const sameSite = this.config.get<'strict' | 'lax' | 'none'>('REFRESH_COOKIE_SAME_SITE', 'strict');
    const secure = this.config.getOrThrow<string>('NODE_ENV') === 'production' || sameSite === 'none';
    return {
      httpOnly: true,
      secure,
      sameSite,
      path: REFRESH_COOKIE_PATH,
    };
  }

  private toSessionResponse(session: AuthSession): SessionResponse {
    return {
      accessToken: session.accessToken,
      tokenType: 'Bearer',
      expiresIn: session.expiresIn,
      member: session.member,
    };
  }
}
