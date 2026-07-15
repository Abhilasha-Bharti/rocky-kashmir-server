import { Types } from 'mongoose';
import { IBlogDocument, IBlog } from './blog.types';
import { BlogModel } from './blog.model';
import { SharedCounterModel } from '../common/counter/counter.model';
import { ConflictError } from '../../core/errors/custom.error';
import { BLOG_CONSTANTS } from './blog.constants';
import { PaginationMeta } from '../../shared/types/api.type';

export class BlogRepository {
  /**
   * Concurrency-safe Sequence Generator for Blog Numbers
   */
  async getNextBlogNumber(): Promise<string> {
    const sequenceDocument = await SharedCounterModel.findByIdAndUpdate(
      'blogId',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    // RK-BLOG-000001 format
    const sequenceString = sequenceDocument.seq.toString().padStart(6, '0');
    return `RK-BLOG-${sequenceString}`;
  }

  async create(blogData: Partial<IBlog>): Promise<IBlogDocument> {
    try {
      const blog = new BlogModel(blogData);
      return await blog.save();
    } catch (error: unknown) {
      const err = error as Record<string, unknown>;
      if (err.code === 11000) {
        if ((err.keyPattern as Record<string, unknown>)?.blogNumber) {
          throw new ConflictError('Blog number already exists.');
        }
        if ((err.keyPattern as Record<string, unknown>)?.slug) {
          throw new ConflictError('Slug already exists. Please choose a different title or slug.');
        }
      }
      throw error;
    }
  }

  async findById(id: string): Promise<IBlogDocument | null> {
    return BlogModel.findOne({ _id: id, isDeleted: false })
      .populate('author', 'firstName lastName email profilePicture')
      .populate('galleryImages', 'url altText type')
      .populate('relatedPosts', 'title slug featuredImage readingTime publishedAt')
      .exec();
  }

  async findBySlug(slug: string): Promise<IBlogDocument | null> {
    return BlogModel.findOne({ slug, isDeleted: false })
      .populate('author', 'firstName lastName email profilePicture')
      .populate('galleryImages', 'url altText type')
      .populate('relatedPosts', 'title slug featuredImage readingTime publishedAt')
      .exec();
  }
  
  async findBySlugHistory(slug: string): Promise<IBlogDocument | null> {
    return BlogModel.findOne({ slugHistory: slug, isDeleted: false })
      .populate('author', 'firstName lastName email profilePicture')
      .populate('galleryImages', 'url altText type')
      .populate('relatedPosts', 'title slug featuredImage readingTime publishedAt')
      .exec();
  }

  async update(id: string, updateData: Partial<IBlog>): Promise<IBlogDocument | null> {
    try {
      return await BlogModel.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
      )
        .populate('author', 'firstName lastName email profilePicture')
        .populate('galleryImages', 'url altText type')
        .populate('relatedPosts', 'title slug featuredImage readingTime publishedAt')
        .exec();
    } catch (error: unknown) {
      const err = error as Record<string, unknown>;
      if (err.code === 11000 && (err.keyPattern as Record<string, unknown>)?.slug) {
        throw new ConflictError('Slug already exists. Please choose a different title or slug.');
      }
      throw error;
    }
  }

  async softDelete(id: string, deletedBy: string): Promise<boolean> {
    const result = await BlogModel.updateOne(
      { _id: id, isDeleted: false },
      { 
        $set: { 
          isDeleted: true, 
          deletedAt: new Date(),
          deletedBy: new Types.ObjectId(deletedBy) 
        } 
      }
    ).exec();
    return result.modifiedCount > 0;
  }

  async findAllPaginated(
    query: Record<string, unknown>,
    page: number,
    limit: number,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<{ data: IBlogDocument[]; meta: PaginationMeta }> {
    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    query.isDeleted = false;

    const [data, total] = await Promise.all([
      BlogModel.find(query)
        .sort(sort as unknown as Record<string, 1 | -1>)
        .skip(skip)
        .limit(limit)
        .populate('author', 'firstName lastName email profilePicture')
        .exec(),
      BlogModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      meta: {
        totalDocs: total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }
  
  async search(
    searchQuery: string,
    query: Record<string, unknown>,
    page: number,
    limit: number
  ): Promise<{ data: IBlogDocument[]; meta: PaginationMeta }> {
    const skip = (page - 1) * limit;
    
    query.isDeleted = false;
    
    if (searchQuery) {
      query.$text = { $search: searchQuery };
    }

    const sort = searchQuery ? { score: { $meta: 'textScore' } } : { publishedAt: -1 };

    const [data, total] = await Promise.all([
      BlogModel.find(query, searchQuery ? { score: { $meta: 'textScore' } } : {})
        .sort(sort as unknown as Record<string, 1 | -1>)
        .skip(skip)
        .limit(limit)
        .populate('author', 'firstName lastName email profilePicture')
        .exec(),
      BlogModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      meta: {
        totalDocs: total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async findFeatured(limit: number = 5): Promise<IBlogDocument[]> {
    return BlogModel.find({
      status: BLOG_CONSTANTS.STATUS.PUBLISHED,
      featured: true,
      isDeleted: false,
      publishedAt: { $lte: new Date() }
    })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('author', 'firstName lastName profilePicture')
      .exec();
  }

  async findLatest(limit: number = 5): Promise<IBlogDocument[]> {
    return BlogModel.find({
      status: BLOG_CONSTANTS.STATUS.PUBLISHED,
      isDeleted: false,
      publishedAt: { $lte: new Date() }
    })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .populate('author', 'firstName lastName profilePicture')
      .exec();
  }
  
  async findPopular(limit: number = 5): Promise<IBlogDocument[]> {
    return BlogModel.find({
      status: BLOG_CONSTANTS.STATUS.PUBLISHED,
      isDeleted: false,
      publishedAt: { $lte: new Date() }
    })
      .sort({ views: -1, likes: -1, publishedAt: -1 })
      .limit(limit)
      .populate('author', 'firstName lastName profilePicture')
      .exec();
  }

  async findRelated(category: string, tags: string[], limit: number = 3, excludeId?: string): Promise<IBlogDocument[]> {
    const query: Record<string, unknown> = {
      status: BLOG_CONSTANTS.STATUS.PUBLISHED,
      isDeleted: false,
      publishedAt: { $lte: new Date() }
    };
    
    if (excludeId) {
      query._id = { $ne: new Types.ObjectId(excludeId) };
    }
    
    if (category || (tags && tags.length > 0)) {
       const orConditions = [];
       if (category) orConditions.push({ category });
       if (tags && tags.length > 0) orConditions.push({ tags: { $in: tags } });
       query.$or = orConditions;
    }

    return BlogModel.find(query)
      .sort({ publishedAt: -1 }) // Ideally sort by relevance or score, but simple sort works
      .limit(limit)
      .populate('author', 'firstName lastName profilePicture')
      .exec();
  }

  async incrementViews(id: string): Promise<void> {
    await BlogModel.updateOne(
      { _id: id, isDeleted: false },
      { $inc: { views: 1 } }
    ).exec();
  }
  
  async incrementLikes(id: string): Promise<void> {
    await BlogModel.updateOne(
      { _id: id, isDeleted: false },
      { $inc: { likes: 1 } }
    ).exec();
  }

  async getStatistics(): Promise<Record<string, unknown>> {
    const stats = await BlogModel.aggregate([
      { $match: { isDeleted: false } },
      {
        $facet: {
          totalBlogs: [{ $count: 'count' }],
          statusBreakdown: [
            { $group: { _id: '$status', count: { $sum: 1 } } }
          ],
          categoryBreakdown: [
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          totalViews: [
            { $group: { _id: null, total: { $sum: '$views' } } }
          ],
          totalLikes: [
            { $group: { _id: null, total: { $sum: '$likes' } } }
          ]
        }
      }
    ]).exec();

    const result = stats[0];
    return {
      totalBlogs: result.totalBlogs[0]?.count || 0,
      statusBreakdown: result.statusBreakdown.reduce((acc: Record<string, number>, curr: { _id: string; count: number }) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      categoryBreakdown: result.categoryBreakdown,
      totalViews: result.totalViews[0]?.total || 0,
      totalLikes: result.totalLikes[0]?.total || 0,
    };
  }
}
