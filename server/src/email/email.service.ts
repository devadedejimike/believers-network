import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** A plain-text email. Plain text avoids HTML injection in links and names. */
export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
}

/**
 * Sends email through the configured provider. If no provider is configured, nothing is sent
 * and send() returns false, so callers can tell the member the truth.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly config: ConfigService) {}

  /** True only when the provider, its API key and the sender address are all present. */
  isConfigured(): boolean {
    return Boolean(
      this.config.get<string>('EMAIL_PROVIDER') &&
        this.config.get<string>('EMAIL_API_KEY') &&
        this.config.get<string>('EMAIL_FROM'),
    );
  }

  /** Returns true only when the provider accepted the message. Never throws, so auth flows stay reliable. */
  async send(email: OutgoingEmail): Promise<boolean> {
    if (!this.isConfigured()) {
      return false;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.getOrThrow<string>('EMAIL_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: this.config.getOrThrow<string>('EMAIL_FROM'),
          to: [email.to],
          subject: email.subject,
          text: email.text,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        this.logger.warn(`Email provider rejected a message with status ${response.status}`);
        return false;
      }
      return true;
    } catch {
      this.logger.warn('Email provider could not be reached');
      return false;
    }
  }
}
