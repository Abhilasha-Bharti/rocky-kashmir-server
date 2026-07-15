import { packageRepository } from './package.repository';
import { IPackageDocument, IPackage } from './package.types';
import { PACKAGE_CONSTANTS } from './package.constants';
import { NotFoundError, ValidationError } from '../../core/errors/custom.error';
import { generateSlug } from '../../utils/slug.util';

export class PackageService {
  /**
   * Auto-generate a unique Package Code (e.g. RK-PKG-000001)
   */
  private async generatePackageCode(): Promise<string> {
    const count = await packageRepository.getTotalCount();
    const sequence = (count + 1).toString().padStart(6, '0');
    return `RK-PKG-${sequence}`;
  }

  /**
   * Create a Package
   */
  async createPackage(data: Partial<IPackage>): Promise<IPackageDocument> {
    // 1. Generate unique package code
    const packageCode = await this.generatePackageCode();

    // 2. Resolve Slug Collisions
    if (!data.name) {
      throw new ValidationError('Package name is required');
    }
    const baseSlug = generateSlug(data.name);
    let slug = baseSlug;
    let counter = 1;
    while (await packageRepository.slugExists(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // 3. Discount Validation (also guarded by Zod, but re-enforcing business rule)
    if (data.discountPrice !== undefined && data.basePrice !== undefined) {
      if (data.discountPrice > data.basePrice) {
        throw new ValidationError('Discount price cannot exceed base price');
      }
    }

    // 4. Guest Count Validation
    if (data.minGuests !== undefined && data.maxGuests !== undefined) {
      if (data.minGuests > data.maxGuests) {
        throw new ValidationError('Minimum guests cannot exceed maximum guests');
      }
    }

    const packageDoc = await packageRepository.create({
      ...data,
      packageCode,
      slug,
      status: data.status || PACKAGE_CONSTANTS.STATUS.DRAFT,
      currency: data.currency || 'INR',
    });

    return packageDoc;
  }

  /**
   * Get Package by ID
   */
  async getPackageById(id: string): Promise<IPackageDocument> {
    const pkg = await packageRepository.findById(id);
    if (!pkg) {
      throw new NotFoundError('Package not found');
    }
    return pkg;
  }

  /**
   * Get Packages with search, filtering, and pagination
   */
  async getPackages(query: Record<string, unknown>): Promise<{ data: IPackageDocument[]; total: number }> {
    const { page = 1, limit = 10, search, status, featured, popular, difficulty, season, sort } = query;
    
    const options = {
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
      sort: (sort === 'price_asc' ? { basePrice: 1 } :
            sort === 'price_desc' ? { basePrice: -1 } :
            { createdAt: -1 }) as Record<string, 1 | -1>,
    };

    if (search) {
      return await packageRepository.search(search as string, options);
    }

    const filter: Record<string, unknown> = {};
    
    // Only admins/operations can see non-active packages usually,
    // but we'll apply filter based on explicit status or default to ACTIVE if public
    if (status) filter.status = status;
    else filter.status = PACKAGE_CONSTANTS.STATUS.ACTIVE;

    if (featured !== undefined) filter.featured = featured === 'true';
    if (popular !== undefined) filter.popular = popular === 'true';
    if (difficulty) filter.difficulty = difficulty;
    if (season) filter.season = season;

    return await packageRepository.findMany(filter, options);
  }

  /**
   * Get Featured Packages
   */
  async getFeaturedPackages(limit = 6): Promise<IPackageDocument[]> {
    return await packageRepository.findFeatured(Number(limit));
  }

  /**
   * Get Popular Packages
   */
  async getPopularPackages(limit = 6): Promise<IPackageDocument[]> {
    return await packageRepository.findPopular(Number(limit));
  }

  /**
   * Update Package
   */
  async updatePackage(id: string, data: Partial<IPackage>): Promise<IPackageDocument> {
    const existing = await packageRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Package not found');
    }

    // Handle slug update if name changes
    let slug = existing.slug;
    if (data.name && data.name !== existing.name) {
      const baseSlug = generateSlug(data.name);
      slug = baseSlug;
      let counter = 1;
      while (await packageRepository.slugExists(slug, id)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      data.slug = slug;
    }

    // Validate discounts
    const newBase = data.basePrice !== undefined ? data.basePrice : existing.basePrice;
    const newDisc = data.discountPrice !== undefined ? data.discountPrice : existing.discountPrice;
    if (newDisc !== undefined && newDisc > newBase) {
      throw new ValidationError('Discount price cannot exceed base price');
    }

    // Validate guests
    const newMin = data.minGuests !== undefined ? data.minGuests : existing.minGuests;
    const newMax = data.maxGuests !== undefined ? data.maxGuests : existing.maxGuests;
    if (newMin > newMax) {
      throw new ValidationError('Minimum guests cannot exceed maximum guests');
    }

    const updated = await packageRepository.update(id, data);
    if (!updated) {
      throw new NotFoundError('Package not found during update');
    }

    return updated;
  }

  /**
   * Soft Delete Package
   */
  async deletePackage(id: string, userId: string): Promise<void> {
    const existing = await packageRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Package not found');
    }

    await packageRepository.softDelete(id, userId);
  }
}

export const packageService = new PackageService();
