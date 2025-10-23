import { apiClient } from './client';
import { handleApiResponse } from './responseHandler';
import type { ApiResponse, PaginationParams, PaginatedResponse } from './types';

// Product types based on the API response
export interface ProductImage {
  id: string;
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  rank: number;
  product_id: string;
  created_at: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  is_active: boolean;
  rank: number;
  children: ProductCategory[];
  created_at: string;
  updated_at: string;
}

export interface ProductDetails {
  id: string;
  product_id: string;
  short_description: string;
  full_description: string;
  rating_average: number;
  rating_count: number;
  view_count: string;
  order_count: string;
  created_at: string;
  updated_at: string;
}

export interface ProductPrice {
  id: string;
  product_id: string;
  price: string;
  sale_price: string;
  currency_code: string;
  is_active: boolean;
  valid_from?: string;
  valid_to?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductInventory {
  low_stock_threshold: number;
  quantity_available: number;
  quantity_damaged: number;
  quantity_reserved: number;
  warehouse_location: string;
}

export interface CreateProductImage {
  is_primary: boolean;
  image_url: string;
}

export interface CreateProductRequest {
  category_id: string;
  details: {
    full_description: string;
    short_description: string;
  };
  images: CreateProductImage[];
  inventory: ProductInventory;
  name: string;
  price_retail: {
    currency_code: string;
    price: string;
    sale_price: string;
    valid_from: string;
    valid_to: string;
  };
  product_type: string;
  selling_type: number;
  sku: string;
  slug: string;
  status: string;
  unit_of_measure: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  status: string;
  product_type: string;
  selling_type: number;
  unit_of_measure: string;
  thumbnail: string;
  category_id: string;
  supplier_id: string;
  created_at: string;
  updated_at: string;
  category: ProductCategory;
  details: ProductDetails;
  price_retail: ProductPrice;
  images: ProductImage[];
  inventory?: ProductInventory;
}

export interface ProductsResponse {
  has_more: boolean;
  items: Product[];
  page: number;
  size: number;
  total: number;
}

class ProductService {
  private readonly basePath = '/products';

  /**
   * Get all products with pagination
   */
  async getProducts(params?: PaginationParams): Promise<ProductsResponse> {
    console.log('Fetching products with params:', params, this.basePath);
    const rawResponse = await apiClient.get<{
      code: string;
      message: string;
      data: ProductsResponse;
    }>(this.basePath, params as Record<string, unknown>);
    
    console.log('Raw products response:', rawResponse);
    
    const response = handleApiResponse(rawResponse);
    console.log('Processed products response:', response);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch products');
    }
    
    return response.data as ProductsResponse;
  }

  /**
   * Get product by ID
   */
  async getProductById(id: string): Promise<Product> {
    const response = await apiClient.get<Product>(`${this.basePath}/${id}`);
    return response.data;
  }

  /**
   * Get product detail by ID
   */
  async getProductDetail(id: string): Promise<Product> {
    console.log('Fetching product detail for ID:', id);
    const rawResponse = await apiClient.get<{
      code: string;
      message: string;
      data: Product;
    }>(`${this.basePath}/detail/${id}`);
    
    console.log('Raw product detail response:', rawResponse);
    
    const response = handleApiResponse(rawResponse);
    console.log('Processed product detail response:', response);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch product detail');
    }
    
    return response.data as Product;
  }

  /**
   * Search products
   */
  async searchProducts(query: string, params?: PaginationParams): Promise<ProductsResponse> {
    const searchParams = {
      ...params,
      search: query,
    };
    const response = await apiClient.get<ProductsResponse>(`${this.basePath}/search`, searchParams);
    return response.data;
  }

  /**
   * Get products by category
   */
  async getProductsByCategory(categoryId: string, params?: PaginationParams): Promise<ProductsResponse> {
    const response = await apiClient.get<ProductsResponse>(`${this.basePath}/category/${categoryId}`, params as Record<string, unknown>);
    return response.data;
  }

  /**
   * Create new product
   */
  async createProduct(productData: CreateProductRequest): Promise<Product> {
    console.log('Creating product with data:', productData);
    const rawResponse = await apiClient.post<{
      code: string;
      message: string;
      data: Product;
    }>(this.basePath, productData);
    
    console.log('Raw create product response:', rawResponse);
    
    const response = handleApiResponse(rawResponse);
    console.log('Processed create product response:', response);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to create product');
    }
    
    return response.data;
  }

  /**
   * Update product
   */
  async updateProduct(id: string, productData: CreateProductRequest): Promise<Product> {
    console.log('Updating product with data:', productData);
    const rawResponse = await apiClient.put<{
      code: string;
      message: string;
      data: Product;
    }>(`${this.basePath}/${id}`, productData);
    
    console.log('Raw update product response:', rawResponse);
    
    const response = handleApiResponse(rawResponse);
    console.log('Processed update product response:', response);
    
    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update product');
    }
    
    return response.data;
  }

  /**
   * Delete product
   */
  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete(`${this.basePath}/${id}`);
  }

  /**
   * Update product status
   */
  async updateProductStatus(id: string, status: string): Promise<Product> {
    const response = await apiClient.patch<Product>(`${this.basePath}/${id}/status`, { status });
    return response.data;
  }

  /**
   * Upload product image
   */
  async uploadProductImage(productId: string, file: File): Promise<ProductImage> {
    const response = await apiClient.upload<ProductImage>(`${this.basePath}/${productId}/images`, file);
    return response.data;
  }
}

export const productService = new ProductService();
export default productService;
