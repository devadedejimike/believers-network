import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  Equals,
  IsEmail,
  IsIn,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { DENOMINATIONS, OTHER_DENOMINATION, PASSWORD_RULES } from '../auth.constants';

const trimmed = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const lowercased = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

/** Names may contain letters (including accented ones), spaces, apostrophes, periods and hyphens. */
const NAME_PATTERN = /^\p{L}[\p{L} .'-]*$/u;

/** A password needs at least one letter and one digit, in addition to the length rule. */
const PASSWORD_PATTERN = /^(?=.*\p{L})(?=.*\d).+$/u;

/** International format: a plus sign, then 8 to 15 digits. Spaces are removed before the check. */
const WHATSAPP_PATTERN = /^\+[1-9]\d{7,14}$/;

const stripSpaces = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value;

/** Body of POST /auth/register. Every field is validated on the server, whatever the browser checked. */
export class RegisterDto {
  @ApiProperty({ example: 'Grace', maxLength: 60 })
  @Transform(trimmed)
  @IsString()
  @Length(1, 60)
  @Matches(NAME_PATTERN, { message: 'First name may only contain letters, spaces, apostrophes, periods and hyphens' })
  firstName!: string;

  @ApiProperty({ example: 'Adeyemi', maxLength: 60 })
  @Transform(trimmed)
  @IsString()
  @Length(1, 60)
  @Matches(NAME_PATTERN, { message: 'Last name may only contain letters, spaces, apostrophes, periods and hyphens' })
  lastName!: string;

  @ApiProperty({ example: 'grace@example.org', maxLength: 254 })
  @Transform(lowercased)
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ minLength: PASSWORD_RULES.minLength, maxLength: PASSWORD_RULES.maxLength, description: 'Must contain a letter and a number.' })
  @IsString()
  @Length(PASSWORD_RULES.minLength, PASSWORD_RULES.maxLength)
  @Matches(PASSWORD_PATTERN, { message: 'Password must contain at least one letter and one number' })
  password!: string;

  @ApiProperty({ example: '+2348012345678' })
  @Transform(stripSpaces)
  @IsString()
  @Matches(WHATSAPP_PATTERN, { message: 'WhatsApp number must include the country code, for example +2348012345678' })
  whatsappNumber!: string;

  @ApiProperty({ enum: DENOMINATIONS, description: 'Used for community information only. It does not grant permissions.' })
  @IsIn(DENOMINATIONS)
  denomination!: string;

  @ApiPropertyOptional({ description: 'Required when denomination is "Other".', maxLength: 120 })
  @ValidateIf((dto: RegisterDto) => dto.denomination === OTHER_DENOMINATION)
  @Transform(trimmed)
  @IsString()
  @Length(2, 120)
  denominationOther?: string;

  @ApiProperty({
    enum: ['BORN_AGAIN', 'DESIRES_NEW_BIRTH'],
    description: 'BORN_AGAIN: "I am a born again Christian." DESIRES_NEW_BIRTH: "I genuinely desire to become born again."',
  })
  @IsIn(['BORN_AGAIN', 'DESIRES_NEW_BIRTH'])
  christianJourney!: 'BORN_AGAIN' | 'DESIRES_NEW_BIRTH';

  @ApiProperty({ enum: ['MALE', 'FEMALE'], description: 'Sensitive personal information. Never shown publicly.' })
  @IsIn(['MALE', 'FEMALE'])
  sex!: 'MALE' | 'FEMALE';

  @ApiProperty({ example: true, description: 'Must be true to register.' })
  @Equals(true)
  acceptTerms!: boolean;

  @ApiProperty({ example: true, description: 'Must be true to register.' })
  @Equals(true)
  acceptPrivacy!: boolean;

  @ApiProperty({ example: true, description: 'Must be true to register.' })
  @Equals(true)
  acceptCommunityGuidelines!: boolean;

  @ApiProperty({ example: true, description: 'Affirms agreement with the foundational identity and beliefs. Must be true.' })
  @Equals(true)
  acceptFoundationalBeliefs!: boolean;
}

/** Body of POST /auth/verify-email. */
export class VerifyEmailDto {
  @ApiProperty({ description: 'Token from the verification link.' })
  @IsString()
  @Length(20, 200)
  token!: string;
}

/** Body of POST /auth/resend-verification and POST /auth/forgot-password. */
export class EmailOnlyDto {
  @ApiProperty({ example: 'grace@example.org' })
  @Transform(lowercased)
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

/** Body of PATCH /auth/email. Lets a signed-in member correct a mistyped address before verifying it. */
export class ChangeEmailDto {
  @ApiProperty({ example: 'grace@example.org' })
  @Transform(lowercased)
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

/** Body of POST /auth/login. */
export class LoginDto {
  @ApiProperty({ example: 'grace@example.org' })
  @Transform(lowercased)
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty()
  @IsString()
  @Length(1, PASSWORD_RULES.maxLength)
  password!: string;
}

/** Body of POST /auth/reset-password. */
export class ResetPasswordDto {
  @ApiProperty({ description: 'Token from the password reset link.' })
  @IsString()
  @Length(20, 200)
  token!: string;

  @ApiProperty({ minLength: PASSWORD_RULES.minLength, maxLength: PASSWORD_RULES.maxLength })
  @IsString()
  @Length(PASSWORD_RULES.minLength, PASSWORD_RULES.maxLength)
  @Matches(PASSWORD_PATTERN, { message: 'Password must contain at least one letter and one number' })
  password!: string;
}
