import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GeographyService } from './geography.service';

@ApiTags('Geography')
@Controller('geography')
export class GeographyController {
  constructor(private readonly geographyService: GeographyService) {}

  @Get()
  @ApiOperation({ summary: 'List the full geography tree' })
  @ApiOkResponse({ description: 'The geography hierarchy with nested children.' })
  getTree() {
    return this.geographyService.getTree();
  }

  @Get(':geoUnitId/chapters')
  @ApiOperation({ summary: 'List chapters within a geography unit' })
  @ApiOkResponse({ description: 'Chapters in this geography unit.' })
  getChapters(@Param('geoUnitId') geoUnitId: string) {
    return this.geographyService.getChapters(geoUnitId);
  }
}
