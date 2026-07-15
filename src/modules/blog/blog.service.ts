import { Types } from 'mongoose';
import { BlogRepository } from './blog.repository';
import { IBlogDocument, IBlog } from './blog.types';
import { BLOG_CONSTANTS } from './blog.constants';
import { generateUniqueSlug, generateSlug } from '../../utils/slug.util';
import { NotFoundError, ValidationError } from '../../core/errors/custom.error';

export class BlogService {
  private repository: BlogRepository;

  constructor() {
    this.repository = new BlogRepository();
  }

  private calculateReadingTime(content: string): number {
    if (!content) return 0;
    const words = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / BLOG_CONSTANTS.READING_SPEED_WPM));
  }

  private extractSearchKeywords(blogData: Partial<IBlog>): string[] {
    const keywords = new Set<string>();
    
    if (blogData.title) blogData.title.split(/\s+/).forEach(w => keywords.add(w.toLowerCase()));
    if (blogData.category) keywords.add(blogData.category.toLowerCase());
    if (blogData.tags) blogData.tags.forEach(t => keywords.add(t.toLowerCase()));
    if (blogData.seo?.keywords) blogData.seo.keywords.forEach(k => keywords.add(k.toLowerCase()));
    
    return Array.from(keywords);
  }

  async createBlog(blogData: Partial<IBlog>, userId: string): Promise<IBlogDocument> {
    const blogNumber = await this.repository.getNextBlogNumber();
    
    const slug = blogData.slug ? generateSlug(blogData.slug) : generateUniqueSlug(blogData.title || blogNumber);
    
    // Validate slug uniqueness
    const existing = await this.repository.findBySlug(slug);
    if (existing) {
      throw new ValidationError(`Slug '${slug}' already exists.`);
    }

    const readingTime = this.calculateReadingTime(blogData.content || '');
    const searchKeywords = this.extractSearchKeywords(blogData);

    const newBlog = await this.repository.create({
      ...blogData,
      blogNumber,
      slug,
      slugHistory: [slug],
      readingTime,
      searchKeywords,
      status: BLOG_CONSTANTS.STATUS.DRAFT, // Always default to DRAFT on creation
      featured: false,
      createdBy: new Types.ObjectId(userId),
      updatedBy: new Types.ObjectId(userId),
    });

    return newBlog;
  }

  async getBlogById(id: string): Promise<IBlogDocument> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');
    return blog;
  }

  async getBlogBySlug(slug: string): Promise<IBlogDocument> {
    const blog = await this.repository.findBySlug(slug);
    if (!blog) {
      // Check history
      const blogFromHistory = await this.repository.findBySlugHistory(slug);
      if (!blogFromHistory) {
         throw new NotFoundError('Blog not found');
      }
      return blogFromHistory;
    }
    return blog;
  }
  
  async getPublicBlogBySlug(slug: string): Promise<IBlogDocument> {
    const blog = await this.getBlogBySlug(slug);
    if (blog.status !== BLOG_CONSTANTS.STATUS.PUBLISHED) {
       throw new NotFoundError('Blog not found');
    }
    return blog;
  }

  async updateBlog(id: string, updateData: Partial<IBlog>, userId: string): Promise<IBlogDocument> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    const dataToUpdate: Partial<IBlog> = { ...updateData };

    if (updateData.slug && updateData.slug !== blog.slug) {
      const newSlug = generateSlug(updateData.slug);
      // Validate uniqueness
      const existing = await this.repository.findBySlug(newSlug);
      if (existing && existing._id.toString() !== id) {
        throw new ValidationError(`Slug '${newSlug}' already exists.`);
      }
      dataToUpdate.slug = newSlug;
      // Maintain slug history
      const history = new Set(blog.slugHistory || []);
      history.add(newSlug);
      dataToUpdate.slugHistory = Array.from(history);
    }

    if (updateData.content !== undefined) {
      dataToUpdate.readingTime = this.calculateReadingTime(updateData.content);
    }

    // Merge search keywords based on existing and new data
    const mergedDataForKeywords = {
      ...blog.toObject(),
      ...updateData
    };
    dataToUpdate.searchKeywords = this.extractSearchKeywords(mergedDataForKeywords);

    dataToUpdate.updatedBy = new Types.ObjectId(userId);

    const updatedBlog = await this.repository.update(id, dataToUpdate);
    if (!updatedBlog) throw new NotFoundError('Blog not found');

    return updatedBlog;
  }

  async deleteBlog(id: string, userId: string): Promise<void> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    await this.repository.softDelete(id, userId);
  }

  async publishBlog(id: string, userId: string): Promise<IBlogDocument> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    if (blog.status === BLOG_CONSTANTS.STATUS.PUBLISHED) {
      throw new ValidationError('Blog is already published');
    }
    
    // State machine check
    if (blog.status === BLOG_CONSTANTS.STATUS.ARCHIVED) {
       // Allow ARCHIVED -> PUBLISHED
    } else if (blog.status !== BLOG_CONSTANTS.STATUS.DRAFT) {
       throw new ValidationError(`Invalid transition from ${blog.status} to PUBLISHED`);
    }

    // Validation Requirements
    if (!blog.title || !blog.content || !blog.featuredImage || !blog.category) {
      throw new ValidationError('Cannot publish: Missing title, content, featuredImage, or category');
    }
    if (!blog.seo?.metaTitle || !blog.seo?.metaDescription) {
      throw new ValidationError('Cannot publish: Missing SEO metaTitle or metaDescription');
    }

    const updatedBlog = await this.repository.update(id, {
      status: BLOG_CONSTANTS.STATUS.PUBLISHED,
      publishedAt: blog.publishedAt || new Date(), // Don't overwrite if it was already published before
      updatedBy: new Types.ObjectId(userId),
    });

    return updatedBlog!;
  }

  async archiveBlog(id: string, userId: string): Promise<IBlogDocument> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    if (blog.status === BLOG_CONSTANTS.STATUS.ARCHIVED) {
      throw new ValidationError('Blog is already archived');
    }

    // State machine check
    if (blog.status !== BLOG_CONSTANTS.STATUS.PUBLISHED) {
      throw new ValidationError(`Invalid transition from ${blog.status} to ARCHIVED. Only PUBLISHED blogs can be ARCHIVED.`);
    }

    const updatedBlog = await this.repository.update(id, {
      status: BLOG_CONSTANTS.STATUS.ARCHIVED,
      archivedAt: new Date(),
      featured: false, // Automatically remove featured flag
      updatedBy: new Types.ObjectId(userId),
    });

    return updatedBlog!;
  }

  async featureBlog(id: string, feature: boolean, userId: string): Promise<IBlogDocument> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    if (feature && blog.status !== BLOG_CONSTANTS.STATUS.PUBLISHED) {
      throw new ValidationError('Only published blogs can be featured');
    }

    const updatedBlog = await this.repository.update(id, {
      featured: feature,
      updatedBy: new Types.ObjectId(userId),
    });

    return updatedBlog!;
  }

  async getAllBlogs(query: Record<string, unknown>, page: number, limit: number, sortBy?: string, sortOrder?: 'asc' | 'desc') {
    return this.repository.findAllPaginated(query, page, limit, sortBy, sortOrder);
  }
  
  async searchBlogs(searchQuery: string, query: Record<string, unknown>, page: number, limit: number) {
    return this.repository.search(searchQuery, query, page, limit);
  }

  async getFeaturedBlogs(limit?: number): Promise<IBlogDocument[]> {
    return this.repository.findFeatured(limit);
  }

  async getLatestBlogs(limit?: number): Promise<IBlogDocument[]> {
    return this.repository.findLatest(limit);
  }
  
  async getPopularBlogs(limit?: number): Promise<IBlogDocument[]> {
    return this.repository.findPopular(limit);
  }

  async getRelatedBlogs(id: string, limit: number = 3): Promise<IBlogDocument[]> {
    const blog = await this.repository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');
    
    // Ensure relatedPosts is an array and filter out nulls/undefined values before accessing .length
    if (blog.relatedPosts && Array.isArray(blog.relatedPosts) && blog.relatedPosts.length > 0) {
      // If we have explicit related posts, we should fetch them, but ensure they are populated.
      // Wait, findById already populates them! But they might be filtered to published ones?
      // findById doesn't filter by published. So we could return only published ones.
      const populatedPosts = blog.relatedPosts as unknown as IBlogDocument[];
      const validPosts = populatedPosts.filter(p => p.status === BLOG_CONSTANTS.STATUS.PUBLISHED && !p.isDeleted);
      if (validPosts.length > 0) return validPosts.slice(0, limit);
    }
    
    // Automatically find related blogs by category and tags
    return this.repository.findRelated(blog.category, blog.tags || [], limit, id);
  }

  async incrementViews(id: string): Promise<void> {
    await this.repository.incrementViews(id);
  }
  
  async incrementLikes(id: string): Promise<void> {
    await this.repository.incrementLikes(id);
  }

  async getStatistics(): Promise<Record<string, unknown>> {
    return this.repository.getStatistics();
  }
}
