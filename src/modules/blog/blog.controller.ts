import { Request, Response } from 'express';
import { BlogService } from './blog.service';
import { asyncHandler } from '../../core/handlers/async.handler';
import { successResponse } from '../../core/response/response.handler';
import { BLOG_CONSTANTS } from './blog.constants';

const blogService = new BlogService();

export const createBlog = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.createBlog(req.body, req.user!.id);
  successResponse({ res, data: blog, message: 'Blog created successfully', statusCode: 201 });
});

export const updateBlog = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.updateBlog(req.params.id as string, req.body, req.user!.id);
  successResponse({ res, data: blog, message: 'Blog updated successfully' });
});

export const deleteBlog = asyncHandler(async (req: Request, res: Response) => {
  await blogService.deleteBlog(req.params.id as string, req.user!.id);
  successResponse({ res, data: null, message: 'Blog deleted successfully', statusCode: 204 });
});

export const publishBlog = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.publishBlog(req.params.id as string, req.user!.id);
  successResponse({ res, data: blog, message: 'Blog published successfully' });
});

export const archiveBlog = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.archiveBlog(req.params.id as string, req.user!.id);
  successResponse({ res, data: blog, message: 'Blog archived successfully' });
});

export const featureBlog = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.featureBlog(req.params.id as string, req.body.featured, req.user!.id);
  successResponse({ res, data: blog, message: req.body.featured ? 'Blog featured successfully' : 'Blog unfeatured successfully' });
});

export const getBlogById = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.getBlogById(req.params.id as string);
  successResponse({ res, data: blog, message: 'Blog retrieved successfully' });
});

export const getPublicBlogBySlug = asyncHandler(async (req: Request, res: Response) => {
  const blog = await blogService.getPublicBlogBySlug(req.params.slug as string);
  await blogService.incrementViews(blog._id.toString());
  
  // Refetch to get updated views
  const updatedBlog = await blogService.getPublicBlogBySlug(req.params.slug as string);
  
  successResponse({ res, data: {
    ...updatedBlog.toObject(),
    relatedPosts: await blogService.getRelatedBlogs(updatedBlog._id.toString(), 3)
  }, message: 'Blog retrieved successfully' });
});

export const likeBlog = asyncHandler(async (req: Request, res: Response) => {
  await blogService.incrementLikes(req.params.id as string);
  successResponse({ res, data: null, message: 'Blog liked successfully' });
});

export const getAllBlogs = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', q, category, tag, ...filters } = req.query as Record<string, unknown>;
  
  const query: Record<string, unknown> = { ...filters };
  
  if (category) query.category = category;
  if (tag) query.tags = { $in: [tag] };
  
  // Public APIs should only see published non-deleted blogs. Admin will have a different endpoint or query.
  // Wait, the instructions say: "All public queries must automatically filter: status=PUBLISHED, isDeleted=false, publishedAt <= current date"
  // Let's enforce that for this public endpoint.
  query.status = BLOG_CONSTANTS.STATUS.PUBLISHED;
  query.publishedAt = { $lte: new Date() };
  
  let result;
  if (q) {
    result = await blogService.searchBlogs(q as string, query, Number(page), Number(limit));
  } else {
    result = await blogService.getAllBlogs(query, Number(page), Number(limit), sortBy as string, sortOrder as 'desc' | 'asc');
  }

  successResponse({ res, data: result.data, message: 'Blogs retrieved successfully', statusCode: 200, meta: result.meta });
});

export const getAdminBlogs = asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', q, ...filters } = req.query as Record<string, unknown>;
  
  const query: Record<string, unknown> = { ...filters };
  
  let result;
  if (q) {
    result = await blogService.searchBlogs(q as string, query, Number(page), Number(limit));
  } else {
    result = await blogService.getAllBlogs(query, Number(page), Number(limit), sortBy as string, sortOrder as 'desc' | 'asc');
  }

  successResponse({ res, data: result.data, message: 'Blogs retrieved successfully', statusCode: 200, meta: result.meta });
});

export const getFeaturedBlogs = asyncHandler(async (req: Request, res: Response) => {
  const blogs = await blogService.getFeaturedBlogs(5);
  successResponse({ res, data: blogs, message: 'Featured blogs retrieved successfully' });
});

export const getLatestBlogs = asyncHandler(async (req: Request, res: Response) => {
  const blogs = await blogService.getLatestBlogs(5);
  successResponse({ res, data: blogs, message: 'Latest blogs retrieved successfully' });
});

export const getPopularBlogs = asyncHandler(async (req: Request, res: Response) => {
  const blogs = await blogService.getPopularBlogs(5);
  successResponse({ res, data: blogs, message: 'Popular blogs retrieved successfully' });
});

export const getStatistics = asyncHandler(async (req: Request, res: Response) => {
  const stats = await blogService.getStatistics();
  successResponse({ res, data: stats, message: 'Statistics retrieved successfully' });
});
