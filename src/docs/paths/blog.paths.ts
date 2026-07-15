export const blogPaths = {
  '/blogs': {
    get: {
      tags: ['Blogs'],
      summary: 'Get all public blogs',
      description: 'Fetch all published blogs with pagination and filtering',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        { name: 'category', in: 'query', schema: { type: 'string' } },
        { name: 'tag', in: 'query', schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    },
    post: {
      tags: ['Blogs'],
      summary: 'Create a new blog (Admin)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateBlogRequest' }
          }
        }
      },
      responses: {
        '201': {
          description: 'Blog created successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/featured': {
    get: {
      tags: ['Blogs'],
      summary: 'Get featured blogs',
      responses: {
        '200': {
          description: 'Featured blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/latest': {
    get: {
      tags: ['Blogs'],
      summary: 'Get latest blogs',
      responses: {
        '200': {
          description: 'Latest blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/popular': {
    get: {
      tags: ['Blogs'],
      summary: 'Get popular blogs',
      responses: {
        '200': {
          description: 'Popular blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/search': {
    get: {
      tags: ['Blogs'],
      summary: 'Search blogs',
      parameters: [
        { name: 'q', in: 'query', required: true, schema: { type: 'string' } },
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }
      ],
      responses: {
        '200': {
          description: 'Blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/admin/statistics': {
    get: {
      tags: ['Blogs'],
      summary: 'Get blog statistics (Admin)',
      security: [{ bearerAuth: [] }],
      responses: {
        '200': {
          description: 'Statistics retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogStatisticsResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/admin/list': {
    get: {
      tags: ['Blogs'],
      summary: 'Get all blogs including drafts and archived (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        { name: 'status', in: 'query', schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blogs retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogListResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/slug/{slug}': {
    get: {
      tags: ['Blogs'],
      summary: 'Get blog by slug (Public)',
      parameters: [
        { name: 'slug', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blog retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/{id}': {
    get: {
      tags: ['Blogs'],
      summary: 'Get blog by ID (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blog retrieved successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    },
    patch: {
      tags: ['Blogs'],
      summary: 'Update a blog (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateBlogRequest' }
          }
        }
      },
      responses: {
        '200': {
          description: 'Blog updated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    },
    delete: {
      tags: ['Blogs'],
      summary: 'Delete a blog (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '204': {
          description: 'Blog deleted successfully'
        }
      }
    }
  },
  '/blogs/{id}/like': {
    patch: {
      tags: ['Blogs'],
      summary: 'Like a blog (Public)',
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blog liked successfully'
        }
      }
    }
  },
  '/blogs/{id}/publish': {
    patch: {
      tags: ['Blogs'],
      summary: 'Publish a blog (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blog published successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/{id}/archive': {
    patch: {
      tags: ['Blogs'],
      summary: 'Archive a blog (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      responses: {
        '200': {
          description: 'Blog archived successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    }
  },
  '/blogs/{id}/feature': {
    patch: {
      tags: ['Blogs'],
      summary: 'Feature or unfeature a blog (Admin)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/FeatureBlogRequest' }
          }
        }
      },
      responses: {
        '200': {
          description: 'Blog featured status updated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BlogResponse' }
            }
          }
        }
      }
    }
  }
};
