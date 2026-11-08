import { Injectable } from '@nestjs/common';
import type { GeoUnit, GeoUnitType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.module';

export interface GeoUnitView {
  id: string;
  name: string;
  type: GeoUnitType;
  parentId: string | null;
  children: GeoUnitView[];
}

@Injectable()
export class GeographyRepository {
  constructor(private readonly prisma: PrismaService) {}

  findRoots(): Promise<GeoUnit[]> {
    return this.prisma.geoUnit.findMany({
      where: { parentId: null },
      orderBy: { name: 'asc' },
    });
  }

  findTree(): Promise<GeoUnit[]> {
    return this.prisma.geoUnit.findMany({
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });
  }

  findById(id: string): Promise<GeoUnit | null> {
    return this.prisma.geoUnit.findUnique({ where: { id } });
  }

  findChaptersByGeoUnit(geoUnitId: string) {
    return this.prisma.chapter.findMany({
      where: { geoUnitId },
      orderBy: { name: 'asc' },
    });
  }
}
