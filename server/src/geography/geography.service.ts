import { Injectable, NotFoundException } from '@nestjs/common';
import type { GeoUnitType } from '@prisma/client';
import { GeographyRepository, type GeoUnitView } from './geography.repository';

@Injectable()
export class GeographyService {
  constructor(private readonly repository: GeographyRepository) {}

  async getTree(): Promise<GeoUnitView[]> {
    const units = await this.repository.findTree();
    return this.buildTree(units);
  }

  async getChapters(geoUnitId: string) {
    const unit = await this.repository.findById(geoUnitId);
    if (!unit) throw new NotFoundException('Geography unit not found.');
    return this.repository.findChaptersByGeoUnit(geoUnitId);
  }

  private buildTree(units: { id: string; name: string; type: GeoUnitType; parentId: string | null }[]): GeoUnitView[] {
    const map = new Map<string, GeoUnitView>();
    for (const u of units) {
      map.set(u.id, { id: u.id, name: u.name, type: u.type, parentId: u.parentId, children: [] });
    }
    const roots: GeoUnitView[] = [];
    for (const u of units) {
      const node = map.get(u.id)!;
      if (u.parentId && map.has(u.parentId)) {
        map.get(u.parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }
    return roots;
  }
}
