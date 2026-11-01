import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { ContactService, type ContactSubmissionResult } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';

/** Public contact form endpoint. */
@ApiTags('Contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  // Stricter limit than the default to slow down automated form spam: 5 submissions per hour per client.
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 60 * 60 * 1000 } })
  @ApiOperation({ summary: 'Submit a message through the public contact form' })
  @ApiCreatedResponse({ description: 'The message was received.' })
  @ApiBadRequestResponse({ description: 'One or more fields are invalid.' })
  @ApiTooManyRequestsResponse({ description: 'Too many submissions from this address.' })
  submit(@Body() dto: CreateContactDto): Promise<ContactSubmissionResult> {
    return this.contactService.submit(dto);
  }
}
