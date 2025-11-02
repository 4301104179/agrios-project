import { apiClient } from './client';
import { handleApiResponse } from './responseHandler';

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  short: string; // excerpt/summary
  thumbnail: string;
  status: 'draft' | 'published' | 'archived';
  author: string;
  lang: string;
  metadata: Record<string, unknown>;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    rank: number;
    metadata: Record<string, unknown>;
  }>;
  tags: Array<{
    id: string;
    name: string;
    slug: string;
    rank: number;
    metadata: Record<string, unknown>;
  }>;
  view_count?: number;
  like_count?: number;
  comment_count?: number;
}

export interface ArticlesResponse {
  data: {
    data: {
      items: Article[];
      total: number;
      page: number;
      size: number;
      has_more: boolean;
    };
  };
}

export interface ArticleDetail {
  data: {
    data: {
      article: Article;
      related_articles: Article[];
    };
  };
}

export interface CreateArticleRequest {
  title: string;
  slug: string;
  content: string;
  short: string;
  thumbnail: string;
  author: string;
  lang: string;
  metadata: Record<string, unknown>;
  tag_ids: number[];
  category_ids: number[];
}

export interface CreateArticleFormData {
  title: string;
  slug: string;
  content: string;
  short: string;
  thumbnail: string;
  author: string;
  lang: string;
  metadata: Record<string, unknown>;
  categories: string[];
  tags: string[];
}

export interface UpdateArticleRequest {
  title: string;
  slug: string;
  content: string;
  short: string;
  thumbnail: string;
  status: 'draft' | 'published' | 'archived';
  author: string;
  lang: string;
  metadata: Record<string, unknown>;
  tag_ids: number[];
  category_ids: number[];
}

export interface UpdateArticleFormData {
  title: string;
  slug: string;
  content: string;
  short: string;
  thumbnail: string;
  status: 'draft' | 'published' | 'archived';
  author: string;
  lang: string;
  metadata: Record<string, unknown>;
  categories: string[];
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  rank?: number;
  metadata?: Record<string, unknown>;
}

export interface CategoriesResponse {
  data: {
    data: {
      items: Category[];
      total: number;
      page: number;
      size: number;
      has_more: boolean;
    };
  };
}

export const articleService = {
  // Get articles list with pagination and filters
  async getArticles(params: {
    page?: number;
    size?: number;
    status?: string;
    category_id?: string;
    search?: string;
  } = {}): Promise<ArticlesResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.size) queryParams.append('size', params.size.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.category_id) queryParams.append('category_id', params.category_id);
    if (params.search) queryParams.append('search', params.search);

    const endpoint = `/articles${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(endpoint);
    return handleApiResponse(response);
  },

  // Get article detail by ID
  async getArticleDetail(id: string): Promise<ArticleDetail> {
    const response = await apiClient.get(`/articles/detail/${id}`);
    return handleApiResponse(response);
  },

  // Create new article
  async createArticle(articleData: CreateArticleRequest): Promise<Article> {
    const response = await apiClient.post('/articles', articleData);
    const result = handleApiResponse(response);
    return result.data;
  },

  // Update article
  async updateArticle(id: string, articleData: UpdateArticleRequest): Promise<Article> {
    console.log('Updating article with data:', articleData);
    const response = await apiClient.put(`/articles/${id}`, articleData);
    console.log('Update article response:', response);
    const result = handleApiResponse(response);
    console.log('Processed update response:', result);
    return result.data;
  },

  // Delete article
  async deleteArticle(id: string): Promise<void> {
    const response = await apiClient.delete(`/articles/${id}`);
    handleApiResponse(response);
  },

  // Publish article
  async publishArticle(id: string): Promise<Article> {
    const response = await apiClient.patch(`/articles/${id}/publish`);
    const result = handleApiResponse(response);
    return result.data;
  },

  // Unpublish article
  async unpublishArticle(id: string): Promise<Article> {
    const response = await apiClient.patch(`/articles/${id}/unpublish`);
    const result = handleApiResponse(response);
    return result.data;
  },

  // Get categories list
  async getCategories(params: {
    page?: number;
    size?: number;
    search?: string;
  } = {}): Promise<CategoriesResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.size) queryParams.append('size', params.size.toString());
    if (params.search) queryParams.append('search', params.search);

    const endpoint = `/articles/categories${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(endpoint);
    return handleApiResponse(response);
  }
};
