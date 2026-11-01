import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Equals, IsBoolean, IsIn, IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { CONTACT_TOPIC_VALUES, type ContactTopicValue } from '../contact.constants';

/** Removes leading and trailing spaces from text inputs before validation. */
const trimmed = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/**
 * Body of POST /api/contact. Every field is validated before the service runs.
 * The honeypot "website" field must stay empty for a human visitor.
 */
export class CreateContactDto {
  @ApiProperty({ example: 'Grace Adeyemi', minLength: 2, maxLength: 120 })
  @Transform(trimmed)
  @IsString()
  @Length(2, 120)
  name!: string;

  @ApiProperty({ example: 'grace@example.org', maxLength: 254 })
  @Transform(trimmed)
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ enum: CONTACT_TOPIC_VALUES })
  @IsIn(CONTACT_TOPIC_VALUES)
  topic!: ContactTopicValue;

  @ApiProperty({ minLength: 10, maxLength: 2000 })
  @Transform(trimmed)
  @IsString()
  @Length(10, 2000)
  message!: string;

  /** The sender must agree to the privacy notice. The API refuses anything other than true. */
  @ApiProperty({ example: true })
  @IsBoolean()
  @Equals(true)
  privacyConsent!: boolean;

  /** Honeypot field. Humans never fill it; submissions that do are discarded. */
  @ApiPropertyOptional({ description: 'Leave empty.' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
