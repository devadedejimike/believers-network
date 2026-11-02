import { Module } from '@nestjs/common';
import { EmailService } from './email.service';

/** Outbound email. Exports the service so auth flows can send verification and reset messages. */
@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
