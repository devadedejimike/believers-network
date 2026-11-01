import { Injectable } from '@nestjs/common';
import type { ContactSubmission, ContactTopic } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

/** Data needed to store a contact submission. */
export interface NewContactSubmission {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  privacyConsentAt: Date;
}

/**
 * Database access for contact submissions. The only public write path in Phase 1.
 */
@Injectable()
export class ContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Stores a submission with status NEW and returns its identifier. */
  create(data: NewContactSubmission): Promise<Pick<ContactSubmission, 'id'>> {
    return this.prisma.contactSubmission.create({
      data,
      select: { id: true },
    });
  }
}
