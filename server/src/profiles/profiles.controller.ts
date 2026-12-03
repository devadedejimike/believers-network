import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AccessTokenGuard, type AuthenticatedRequest } from '../auth/access-token.guard';
import { ProfilesService, type OwnProfileView } from './profiles.service';
import {
  AddExperienceDto,
  AddSkillDto,
  OnboardingDto,
  UpdateExperienceDto,
  UpdateProfileDto,
} from './dto/profiles.dto';

/**
 * HTTP layer for member profiles. Every route requires a verified signed-in member.
 * Viewing another member's profile by username is also authenticated, so no
 * profile data is public.
 */
@ApiTags('Profiles')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post('me')
  @ApiOperation({ summary: 'Create your profile. One-time onboarding step' })
  @ApiCreatedResponse({ description: 'Profile created.' })
  @ApiConflictResponse({ description: 'Profile already exists or username is taken.' })
  onboard(@Req() request: AuthenticatedRequest, @Body() dto: OnboardingDto): Promise<OwnProfileView> {
    return this.profilesService.onboard(request.authUser, dto);
  }

  @Get('me')
  @ApiOperation({ summary: "Return your own profile with skills and experiences" })
  @ApiOkResponse({ description: 'Your profile.' })
  @ApiNotFoundResponse({ description: 'No profile yet.' })
  getOwn(@Req() request: AuthenticatedRequest): Promise<OwnProfileView> {
    return this.profilesService.getOwnProfile(request.authUser.id);
  }

  @Get(':username')
  @ApiOperation({ summary: "View another member's profile by username" })
  @ApiOkResponse({ description: 'The member profile.' })
  @ApiNotFoundResponse({ description: 'Profile not found or private.' })
  view(@Req() request: AuthenticatedRequest, @Param('username') username: string) {
    return this.profilesService.viewProfile(request.authUser, username);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Edit your profile. Omitted fields stay unchanged' })
  @ApiOkResponse({ description: 'Profile updated.' })
  @ApiNotFoundResponse({ description: 'No profile yet.' })
  update(@Req() request: AuthenticatedRequest, @Body() dto: UpdateProfileDto): Promise<OwnProfileView> {
    return this.profilesService.updateProfile(request.authUser.id, dto);
  }

  @Post('me/skills')
  @ApiOperation({ summary: 'Add a skill to your profile' })
  @ApiOkResponse({ description: 'Skill added.' })
  @ApiConflictResponse({ description: 'Skill already listed.' })
  addSkill(@Req() request: AuthenticatedRequest, @Body() dto: AddSkillDto): Promise<OwnProfileView> {
    return this.profilesService.addSkill(request.authUser.id, dto);
  }

  @Delete('me/skills/:skillId')
  @ApiOperation({ summary: 'Remove a skill from your profile' })
  @ApiOkResponse({ description: 'Skill removed.' })
  removeSkill(@Req() request: AuthenticatedRequest, @Param('skillId') skillId: string): Promise<OwnProfileView> {
    return this.profilesService.removeSkill(request.authUser.id, skillId);
  }

  @Post('me/experiences')
  @ApiOperation({ summary: 'Add a professional or ministry experience entry' })
  @ApiOkResponse({ description: 'Experience added.' })
  addExperience(@Req() request: AuthenticatedRequest, @Body() dto: AddExperienceDto): Promise<OwnProfileView> {
    return this.profilesService.addExperience(request.authUser.id, dto);
  }

  @Patch('me/experiences/:experienceId')
  @ApiOperation({ summary: 'Edit an experience entry' })
  @ApiOkResponse({ description: 'Experience updated.' })
  @ApiNotFoundResponse({ description: 'Experience entry not found.' })
  updateExperience(
    @Req() request: AuthenticatedRequest,
    @Param('experienceId') experienceId: string,
    @Body() dto: UpdateExperienceDto,
  ): Promise<OwnProfileView> {
    return this.profilesService.updateExperience(request.authUser.id, experienceId, dto);
  }

  @Delete('me/experiences/:experienceId')
  @ApiOperation({ summary: 'Delete an experience entry' })
  @ApiOkResponse({ description: 'Experience removed.' })
  deleteExperience(
    @Req() request: AuthenticatedRequest,
    @Param('experienceId') experienceId: string,
  ): Promise<OwnProfileView> {
    return this.profilesService.deleteExperience(request.authUser.id, experienceId);
  }
}
