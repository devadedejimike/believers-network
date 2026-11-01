import { Injectable, Logger } from '@nestjs/common';
import { ContactRepository } from './contact.repository';
import { CONTACT_SUCCESS_MESSAGE, CONTACT_TOPIC_TO_DB } from './contact.constants';
import type { CreateContactDto } from './dto/create-contact.dto';

/** Response returned after a contact message is accepted. */
export interface ContactSubmissionResult {
  id: string;
  message: string;
}

/**
 * Contact business rules:
 * - A message is stored only when the privacy notice was accepted, and the consent time is recorded.
 * - If the honeypot field is filled, the message is treated as spam. The sender still sees
 *   a success response, so the bot learns nothing, but nothing is saved.
 */
@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(private readonly contactRepository: ContactRepository) {}

  async submit(dto: CreateContactDto): Promise<ContactSubmissionResult> {
    if (dto.website) {
      this.logger.warn('Contact submission discarded by honeypot');
      return { id: '00000000-0000-0000-0000-000000000000', message: CONTACT_SUCCESS_MESSAGE };
    }

    const record = await this.contactRepository.create({
      name: dto.name,
      email: dto.email,
      topic: CONTACT_TOPIC_TO_DB[dto.topic],
      message: dto.message,
      privacyConsentAt: new Date(),
    });

    return { id: record.id, message: CONTACT_SUCCESS_MESSAGE };
  }
}
