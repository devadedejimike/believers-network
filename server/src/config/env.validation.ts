import { Transform, plainToInstance } from 'class-transformer';
import { IsBoolean, IsInt, IsIn, IsString, Matches, Max, Min, validateSync } from 'class-validator';

/**
 * Environment variables the API needs at startup. Values come from the process
 * environment or a local .env file (see server/.env.example).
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
