import { Transform, plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MinLength,
  Min,
  validateSync,
} from 'class-validator';

/**
 * Environment variables the API needs. Values come from the process environment
 * or a local .env file (see server/.env.example). Secrets are never written into code.
 */
class EnvironmentVariables {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV!: 'development' | 'test' | 'production';

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT!: number;

  /** PostgreSQL connection string. Must be supplied by the environment, never written into code. */
  @IsString()
  @Matches(/^postgres(ql)?:\/\//, { message: 'DATABASE_URL must be a PostgreSQL connection string' })
  DATABASE_URL!: string;

  /** Comma-separated list of frontend origins allowed to call the API from a browser. */
  @IsString()
  CORS_ORIGINS!: string;

  /** Set to true only when the API runs behind a reverse proxy or load balancer. */
  @IsBoolean()
  @Transform(({ value }) => value === true || value === 'true')
  TRUST_PROXY!: boolean;

  /** Public address of the frontend. Used to build links in emails. */
  @IsString()
  @Matches(/^https?:\/\//, { message: 'APP_PUBLIC_URL must start with http:// or https://' })
  APP_PUBLIC_URL!: string;

  /** Signing key for access tokens. Must be long and random; it is never sent to the browser. */
  @IsString()
  @MinLength(32, { message: 'JWT_ACCESS_SECRET must be at least 32 characters' })
  JWT_ACCESS_SECRET!: string;

  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(3600)
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  ACCESS_TOKEN_TTL_SECONDS?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  REFRESH_TOKEN_TTL_DAYS?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(168)
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  EMAIL_VERIFICATION_TTL_HOURS?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(1440)
  @Transform(({ value }) => (value === undefined || value === '' ? undefined : Number(value)))
  PASSWORD_RESET_TTL_MINUTES?: number;

  /** SameSite policy for the refresh cookie. Use "none" only when frontend and API are on different sites. */
  @IsOptional()
  @IsIn(['strict', 'lax', 'none'])
  REFRESH_COOKIE_SAME_SITE?: 'strict' | 'lax' | 'none';

  /** Email delivery provider. Leave empty until a provider account is configured. */
  @IsOptional()
  @IsIn(['resend'])
  EMAIL_PROVIDER?: 'resend';

  /** API key for the email provider. Server-only; never exposed to the frontend. */
  @IsOptional()
  @IsString()
  EMAIL_API_KEY?: string;

  /** Sender address shown on outgoing emails, for example "BELIEVERS NETWORK <no-reply@example.org>". */
  @IsOptional()
  @IsString()
  EMAIL_FROM?: string;
}

/**
 * Checks the environment when the application starts and fails fast if anything is missing.
 * Error messages name the variable but never echo its value, so secrets are not written to logs.
 */
export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
    throw new Error(`Invalid environment configuration: ${messages.join('; ')}`);
  }

  return validated;
}
