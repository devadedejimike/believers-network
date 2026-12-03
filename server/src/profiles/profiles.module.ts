import { Module } from '@nestjs/common';
import { ProfilesController } from './profiles.controller';
import { ProfileRepository } from './profiles.repository';
import { ProfilesService } from './profiles.service';

/** Member profiles, skills and experiences. */
@Module({
  controllers: [ProfilesController],
  providers: [ProfileRepository, ProfilesService],
  exports: [ProfilesService],
})
export class ProfilesModule {}
