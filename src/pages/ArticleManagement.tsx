import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import {
  Plus,
  Search,
  FileText,
  Eye,
  Edit,
  Trash2,
  Calendar,
  User,
  Tag,
  BookOpen,
  TrendingUp,
  MessageSquare,
  Heart,
} from "lucide-react";
import { articleService } from "@/services/api";
import type { Article, ArticlesResponse, ArticleDetail, UpdateArticleRequest, CreateArticleRequest, UpdateArticleFormData, CreateArticleFormData } from "@/services/api/article";
import ArticleEditor from "@/components/ArticleEditor";
import TinyMCEEditor from "@/components/TinyMCEEditor";
import SimpleTinyMCEEditor from "@/components/SimpleTinyMCEEditor";
import TinyMCETest from "@/components/TinyMCETest";
import FallbackEditor from "@/components/FallbackEditor";

const ITEMS_PER_PAGE = 10;

// Hard-coded options for categories and tags
const CATEGORY_OPTIONS = [
  { value: 1, label: "Khuyến nông-lâm-ngư" },
  { value: 2, label: "Khuyến nông" }
];

const TAG_OPTIONS = [
  { value: 1, label: "Nông nghiệp" }
];

export default function ArticleManagement() {
  const { toast } = useToast();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateArticleFormData>({
    title: '',
    slug: '',
    content: '',
    short: '',
    thumbnail: '',
    status: 'draft',
    author: '',
    lang: 'VI',
    metadata: {},
    categories: [],
    tags: []
  });

  const [createFormData, setCreateFormData] = useState<CreateArticleFormData>({
    title: '',
    slug: '',
    content: '',
    short: '',
    thumbnail: '',
    status: 'draft',
    author: '',
    lang: 'VI',
    metadata: {},
    categories: [],
    tags: []
  });

  // Helper functions for name/ID conversion
  const convertNamesToIds = (names: string[]): number[] => {
    return names.map(name => {
      const category = CATEGORY_OPTIONS.find(opt => opt.label === name);
      const tag = TAG_OPTIONS.find(opt => opt.label === name);
      return category?.value || tag?.value || 1;
    });
  };

  const convertIdsToNames = (ids: number[]): string[] => {
    return ids.map(id => {
      const category = CATEGORY_OPTIONS.find(opt => opt.value === id);
      const tag = TAG_OPTIONS.find(opt => opt.value === id);
      return category?.label || tag?.label || `Unknown ${id}`;
    });
  };

  // Load articles (initial load and pagination) - without searchTerm
  const loadArticles = useCallback(async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      const params = {
        page: currentPage,
        size: ITEMS_PER_PAGE,
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(categoryFilter !== "all" && { category: categoryFilter }),
      };

      const response = await articleService.getArticles(params);
      console.log("Articles response:", response);
      setArticles(response.data.data.items);
      setTotalItems(response.data.data.total);
      setTotalPages(Math.ceil(response.data.data.total / ITEMS_PER_PAGE));
    } catch (err) {
      console.error("Error loading articles:", err);
      setError("Không thể tải danh sách bài viết");
      setArticles([]);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }, [currentPage, statusFilter, categoryFilter]);

  // Search articles (without blocking UI)
  const searchArticles = useCallback(async () => {
    try {
      setSearchLoading(true);
      const params = {
        page: 1, // Reset to first page when searching
        size: ITEMS_PER_PAGE,
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(categoryFilter !== "all" && { category: categoryFilter }),
      };

      const response = await articleService.getArticles(params);
      console.log("Search response:", response);
      setArticles(response.data.data.items);
      setTotalItems(response.data.data.total);
      setTotalPages(Math.ceil(response.data.data.total / ITEMS_PER_PAGE));
      setCurrentPage(1); // Reset to first page
    } catch (err) {
      console.error("Error searching articles:", err);
      setError("Không thể tìm kiếm bài viết");
      setArticles([]);
    } finally {
      setSearchLoading(false);
    }
  }, [searchTerm, statusFilter, categoryFilter]);

  // Initial load
  useEffect(() => {
    loadArticles(true);
  }, []);

  // Load articles when filters change (not search)
  useEffect(() => {
    if (statusFilter !== "all" || categoryFilter !== "all") {
      loadArticles(false);
    }
  }, [statusFilter, categoryFilter, loadArticles]);

  // Load articles when page changes
  useEffect(() => {
    if (currentPage > 1) {
      loadArticles(false);
    }
  }, [currentPage, loadArticles]);

  // Search effect - only trigger when searchTerm changes
  useEffect(() => {
    if (searchTerm !== "") {
      searchArticles();
    } else {
      // If search is cleared, reload all articles without loading state
      loadArticles(false);
    }
  }, [searchTerm, searchArticles, loadArticles]);

  const handleViewDetail = async (article: Article) => {
    try {
      setLoading(true);
      const articleDetail = await articleService.getArticleDetail(article.id);
      console.log("Article detail:", articleDetail);
      setSelectedArticle(articleDetail.data.data.article);
      setIsDetailDialogOpen(true);
    } catch (err) {
      console.error("Error loading article detail:", err);
      setError("Không thể tải chi tiết bài viết");
      // Fallback to basic article info
      setSelectedArticle(article);
      setIsDetailDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleEditArticle = async (article: Article) => {
    try {
      setLoading(true);
      const articleDetail = await articleService.getArticleDetail(article.id);
      console.log("Article detail for edit:", articleDetail);
      const articleData = articleDetail.data.data.article;
      
      // Populate form data - keep names for display
      setEditFormData({
        title: articleData.title,
        slug: articleData.slug,
        content: articleData.content,
        short: articleData.short,
        thumbnail: articleData.thumbnail,
        status: articleData.status,
        author: articleData.author,
        lang: articleData.lang,
        metadata: articleData.metadata,
        categories: articleData.categories.map(cat => cat.name),
        tags: articleData.tags.map(tag => tag.name)
      });
      
      setSelectedArticle(articleData);
      setIsEditDialogOpen(true);
    } catch (err) {
      console.error("Error loading article for edit:", err);
      toast({
        title: "Lỗi",
        description: "Không thể tải thông tin bài viết để chỉnh sửa",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveArticle = async () => {
    if (!selectedArticle) return;
    
    try {
      setLoading(true);
      // Convert form data to API format
      const apiData: UpdateArticleRequest = {
        title: editFormData.title,
        slug: editFormData.slug,
        content: editFormData.content,
        short: editFormData.short,
        thumbnail: editFormData.thumbnail,
        status: editFormData.status,
        author: editFormData.author,
        lang: editFormData.lang,
        metadata: editFormData.metadata,
        category_ids: convertNamesToIds(editFormData.categories),
        tag_ids: convertNamesToIds(editFormData.tags)
      };
      console.log("Saving article with data:", apiData);
      const updatedArticle = await articleService.updateArticle(selectedArticle.id, apiData);
      console.log("Updated article response:", updatedArticle);
      
      toast({
        title: "Thành công",
        description: "Cập nhật bài viết thành công",
      });
      
      setIsEditDialogOpen(false);
      loadArticles(false);
    } catch (err) {
      console.error("Error updating article:", err);
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật bài viết",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await articleService.deleteArticle(id);
      toast({
        title: "Thành công",
        description: "Xóa bài viết thành công",
      });
      loadArticles(false);
    } catch (err) {
      console.error("Error deleting article:", err);
      toast({
        title: "Lỗi",
        description: "Không thể xóa bài viết",
        variant: "destructive",
      });
    }
  };

  const handleCreateArticle = async () => {
    try {
      setLoading(true);
      // Convert form data to API format
      const apiData: CreateArticleRequest = {
        title: createFormData.title,
        slug: createFormData.slug,
        content: createFormData.content,
        short: createFormData.short,
        thumbnail: createFormData.thumbnail,
        status: createFormData.status,
        author: createFormData.author,
        lang: createFormData.lang,
        metadata: createFormData.metadata,
        category_ids: convertNamesToIds(createFormData.categories),
        tag_ids: convertNamesToIds(createFormData.tags)
      };
      console.log("Creating article with data:", apiData);
      const newArticle = await articleService.createArticle(apiData);
      console.log("Created article response:", newArticle);
      
      toast({
        title: "Thành công",
        description: "Tạo bài viết thành công",
      });
      
      setIsCreateDialogOpen(false);
      // Reset form
      setCreateFormData({
        title: '',
        slug: '',
        content: '',
        short: '',
        thumbnail: '',
        status: 'draft',
        author: '',
        lang: 'VI',
        metadata: {},
        categories: [],
        tags: []
      });
      loadArticles(false);
    } catch (err) {
      console.error("Error creating article:", err);
      toast({
        title: "Lỗi",
        description: "Không thể tạo bài viết",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Article['status']) => {
    const statusConfig = {
      draft: { label: 'Bản nháp', color: 'bg-gray-100 text-gray-800' },
      published: { label: 'Đã xuất bản', color: 'bg-green-100 text-green-800' },
      archived: { label: 'Đã lưu trữ', color: 'bg-yellow-100 text-yellow-800' }
    };

    const config = statusConfig[status];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  if (loading && articles.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải danh sách bài viết...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <FileText className="w-6 h-6 mr-2" />
            Quản lý bài viết
          </h1>
          <p className="text-green-600">Quản lý và theo dõi các bài viết trong hệ thống</p>
        </div>
        <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => setIsCreateDialogOpen(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm bài viết
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Bộ lọc</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Tìm kiếm theo tiêu đề, nội dung..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-green-200"
                />
                {searchLoading && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 border-green-200">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="draft">Bản nháp</SelectItem>
                  <SelectItem value="published">Đã xuất bản</SelectItem>
                  <SelectItem value="archived">Đã lưu trữ</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40 border-green-200">
                  <SelectValue placeholder="Danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả danh mục</SelectItem>
                  <SelectItem value="news">Tin tức</SelectItem>
                  <SelectItem value="guide">Hướng dẫn</SelectItem>
                  <SelectItem value="technology">Công nghệ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Articles Table */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-green-800">
              Danh sách bài viết
            </h2>
            <p className="text-green-600">
              Quản lý và theo dõi thông tin bài viết
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge
              variant="outline"
              className="text-green-700 border-green-200"
            >
              {articles.length} bài viết
            </Badge>
          </div>
        </div>

        {/* Articles Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="w-20">Hình ảnh</TableHead>
                <TableHead>Tiêu đề</TableHead>
                <TableHead>Tác giả</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="w-32">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles.map((article) => (
                <TableRow key={article.id} className="hover:bg-gray-50">
                  {/* Hình ảnh */}
                  <TableCell>
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                      <img
                        src={article.thumbnail || '/placeholder-image.jpg'}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </TableCell>
                  
                  {/* Tiêu đề */}
                  <TableCell>
                    <div className="max-w-xs">
                      <p className="font-medium text-gray-900 truncate" title={article.title}>
                        {article.title}
                      </p>
                      {/* <p className="text-sm text-gray-500 mt-1">
                        {formatContent(article.excerpt, 80)}
                      </p> */}
                    </div>
                  </TableCell>
                  
                  {/* Tác giả */}
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {article.author}
                      </span>
                    </div>
                  </TableCell>
                  
                  {/* Danh mục */}
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-blue-700 border-blue-200 bg-blue-50"
                    >
                      {article.categories && Array.isArray(article.categories)
                        ? article.categories.map((cat: { name: string }, idx: number) => (
                            <span key={cat.name + idx}>
                              {cat.name}{idx < article.categories.length - 1 ? ', ' : ''}
                            </span>
                          ))
                        : null}
                    </Badge>
                  </TableCell>
                  
                  {/* Trạng thái */}
                  <TableCell>
                    {getStatusBadge(article.status)}
                  </TableCell>
                  
                  {/* Ngày tạo */}
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {formatDate(article.created_at)}
                      </span>
                    </div>
                  </TableCell>
                  
                  {/* Thao tác */}
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetail(article)}
                        className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditArticle(article)}
                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 border-green-200 hover:border-green-300"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                            <AlertDialogDescription>
                              Bạn có chắc chắn muốn xóa bài viết "{article.title}"?
                              Hành động này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Hủy</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(article.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Xóa
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Empty State */}
        {articles.length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Không tìm thấy bài viết
              </h3>
              <p className="text-gray-500 mb-4">
                Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
              </p>
              <Button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                  setCurrentPage(1);
                }}
                variant="outline"
              >
                Xóa bộ lọc
              </Button>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={() => setCurrentPage(page)}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
            
            <div className="text-sm text-green-600 mt-2 text-center">
              Hiển thị {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} trong tổng số{" "}
              {totalItems} bài viết
            </div>
          </div>
        )}
      </div>

      {/* Article Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-green-800">Chi tiết bài viết</DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về bài viết
            </DialogDescription>
          </DialogHeader>
          
          {selectedArticle && (
            <div className="space-y-6">
              {/* Article Header */}
              <div className="border-b border-gray-200 pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {selectedArticle.title}
                    </h2>
                    {/* <p className="text-gray-600 mb-4">
                      {selectedArticle.excerpt}
                    </p> */}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>{selectedArticle.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(selectedArticle.created_at)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{selectedArticle.view_count} lượt xem</span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    {getStatusBadge(selectedArticle.status)}
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              {selectedArticle.thumbnail && (
                <div className="w-full h-64 rounded-lg overflow-hidden">
                  <img
                    src={selectedArticle.thumbnail}
                    alt={selectedArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Article Content */}
              <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                <ArticleEditor 
                  content={selectedArticle.content}
                  className="min-h-[200px]"
                />
              </div>

              {/* Article Meta */}
              <div className="border-t border-gray-200 pt-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Thông tin bài viết</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">ID:</span>
                      <span className="font-mono">{selectedArticle.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Slug:</span>
                      <span className="font-mono">{selectedArticle.slug}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Danh mục:</span>
                      {selectedArticle.categories && Array.isArray(selectedArticle.categories) && selectedArticle.categories.length > 0 ? (
                        selectedArticle.categories.map((cat, idx) => (
                          <Badge
                            key={cat.id ?? cat.name + idx}
                            variant="outline"
                            className="text-blue-700 border-blue-200 mr-1 bg-blue-50"
                          >
                            {cat.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-gray-400">Không có danh mục</span>
                      )}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Cập nhật lần cuối:</span>
                      <span>{formatDate(selectedArticle.updated_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-gray-900 mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedArticle.tags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant="outline"
                          className="text-purple-700 border-purple-200 bg-purple-50"
                        >
                          <Tag className="w-3 h-3 mr-1" />
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Đóng
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                setIsDetailDialogOpen(false);
                if (selectedArticle) {
                  handleEditArticle(selectedArticle);
                }
              }}
            >
              <Edit className="w-4 h-4 mr-2" />
              Chỉnh sửa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Article Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-green-800">Chỉnh sửa bài viết</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin bài viết
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Tiêu đề *</Label>
                <Input
                  id="title"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({...editFormData, title: e.target.value})}
                  placeholder="Nhập tiêu đề bài viết"
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={editFormData.slug}
                  onChange={(e) => setEditFormData({...editFormData, slug: e.target.value})}
                  placeholder="slug-bai-viet"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="author">Tác giả *</Label>
                <Input
                  id="author"
                  value={editFormData.author}
                  onChange={(e) => setEditFormData({...editFormData, author: e.target.value})}
                  placeholder="Tên tác giả"
                />
              </div>
              <div>
                <Label htmlFor="status">Trạng thái</Label>
                <Select 
                  value={editFormData.status} 
                  onValueChange={(value: 'draft' | 'published' | 'archived') => 
                    setEditFormData({...editFormData, status: value})
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Bản nháp</SelectItem>
                    <SelectItem value="published">Đã xuất bản</SelectItem>
                    <SelectItem value="archived">Đã lưu trữ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="short">Tóm tắt</Label>
              <Input
                id="short"
                value={editFormData.short}
                onChange={(e) => setEditFormData({...editFormData, short: e.target.value})}
                placeholder="Mô tả ngắn gọn về bài viết"
              />
            </div>

            <div>
              <Label htmlFor="thumbnail">Hình ảnh đại diện</Label>
              <Input
                id="thumbnail"
                value={editFormData.thumbnail}
                onChange={(e) => setEditFormData({...editFormData, thumbnail: e.target.value})}
                placeholder="URL hình ảnh"
              />
            </div>

            {/* WYSIWYG Content Editor */}
            <div>
              <Label htmlFor="content">Nội dung *</Label>
              <FallbackEditor
                value={editFormData.content}
                onChange={(content) => setEditFormData({...editFormData, content})}
                height={500}
                placeholder="Nhập nội dung bài viết..."
              />
              <p className="text-sm text-gray-500 mt-2">
                Sử dụng thanh công cụ để định dạng nội dung. Hỗ trợ chèn hình ảnh, liên kết, danh sách và nhiều tính năng khác.
              </p>
            </div>

            {/* Categories */}
            <div>
              <Label>Danh mục</Label>
              <div className="space-y-2">
                {editFormData.categories.map((categoryName, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Select
                      value={categoryName}
                      onValueChange={(value) => {
                        const newCategories = [...editFormData.categories];
                        newCategories[index] = value;
                        setEditFormData({...editFormData, categories: newCategories});
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn danh mục" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.label}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newCategories = editFormData.categories.filter((_, i) => i !== index);
                        setEditFormData({...editFormData, categories: newCategories});
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditFormData({
                      ...editFormData,
                      categories: [...editFormData.categories, '']
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm danh mục
                </Button>
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <div className="space-y-2">
                {editFormData.tags.map((tagName, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Select
                      value={tagName}
                      onValueChange={(value) => {
                        const newTags = [...editFormData.tags];
                        newTags[index] = value;
                        setEditFormData({...editFormData, tags: newTags});
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn tag" />
                      </SelectTrigger>
                      <SelectContent>
                        {TAG_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.label}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newTags = editFormData.tags.filter((_, i) => i !== index);
                        setEditFormData({...editFormData, tags: newTags});
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditFormData({
                      ...editFormData,
                      tags: [...editFormData.tags, '']
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm tag
                </Button>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleSaveArticle}
              disabled={loading}
            >
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Article Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-green-800">Tạo bài viết mới</DialogTitle>
            <DialogDescription>
              Thêm bài viết mới vào hệ thống
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create-title">Tiêu đề *</Label>
                <Input
                  id="create-title"
                  value={createFormData.title}
                  onChange={(e) => setCreateFormData({...createFormData, title: e.target.value})}
                  placeholder="Nhập tiêu đề bài viết"
                />
              </div>
              <div>
                <Label htmlFor="create-slug">Slug *</Label>
                <Input
                  id="create-slug"
                  value={createFormData.slug}
                  onChange={(e) => setCreateFormData({...createFormData, slug: e.target.value})}
                  placeholder="slug-bai-viet"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create-author">Tác giả *</Label>
                <Input
                  id="create-author"
                  value={createFormData.author}
                  onChange={(e) => setCreateFormData({...createFormData, author: e.target.value})}
                  placeholder="Tên tác giả"
                />
              </div>
              <div>
                <Label htmlFor="create-status">Trạng thái</Label>
                <Select 
                  value={createFormData.status} 
                  onValueChange={(value: 'draft' | 'published' | 'archived') => 
                    setCreateFormData({...createFormData, status: value})
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Bản nháp</SelectItem>
                    <SelectItem value="published">Đã xuất bản</SelectItem>
                    <SelectItem value="archived">Đã lưu trữ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="create-short">Tóm tắt</Label>
              <Input
                id="create-short"
                value={createFormData.short}
                onChange={(e) => setCreateFormData({...createFormData, short: e.target.value})}
                placeholder="Mô tả ngắn gọn về bài viết"
              />
            </div>

            <div>
              <Label htmlFor="create-thumbnail">Hình ảnh đại diện</Label>
              <Input
                id="create-thumbnail"
                value={createFormData.thumbnail}
                onChange={(e) => setCreateFormData({...createFormData, thumbnail: e.target.value})}
                placeholder="URL hình ảnh"
              />
            </div>

            {/* WYSIWYG Content Editor */}
            <div>
              <Label htmlFor="create-content">Nội dung *</Label>
              <FallbackEditor
                value={createFormData.content}
                onChange={(content) => setCreateFormData({...createFormData, content})}
                height={500}
                placeholder="Nhập nội dung bài viết..."
              />
              <p className="text-sm text-gray-500 mt-2">
                Sử dụng thanh công cụ để định dạng nội dung. Hỗ trợ chèn hình ảnh, liên kết, danh sách và nhiều tính năng khác.
              </p>
            </div>

            {/* Categories */}
            <div>
              <Label>Danh mục</Label>
              <div className="space-y-2">
                {createFormData.categories.map((categoryName, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Select
                      value={categoryName}
                      onValueChange={(value) => {
                        const newCategories = [...createFormData.categories];
                        newCategories[index] = value;
                        setCreateFormData({...createFormData, categories: newCategories});
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn danh mục" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.label}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newCategories = createFormData.categories.filter((_, i) => i !== index);
                        setCreateFormData({...createFormData, categories: newCategories});
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCreateFormData({
                      ...createFormData,
                      categories: [...createFormData.categories, '']
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm danh mục
                </Button>
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <div className="space-y-2">
                {createFormData.tags.map((tagName, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Select
                      value={tagName}
                      onValueChange={(value) => {
                        const newTags = [...createFormData.tags];
                        newTags[index] = value;
                        setCreateFormData({...createFormData, tags: newTags});
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn tag" />
                      </SelectTrigger>
                      <SelectContent>
                        {TAG_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.label}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newTags = createFormData.tags.filter((_, i) => i !== index);
                        setCreateFormData({...createFormData, tags: newTags});
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCreateFormData({
                      ...createFormData,
                      tags: [...createFormData.tags, '']
                    });
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm tag
                </Button>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleCreateArticle}
              disabled={loading}
            >
              {loading ? 'Đang tạo...' : 'Tạo bài viết'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
