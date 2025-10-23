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
  PaginationEllipsis,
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
  DialogTrigger,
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
  Package,
  TrendingUp,
  MapPin,
  Phone,
  CreditCard,
  Edit,
  Trash2,
  DollarSign,
  Eye,
  Calendar,
  Building,
  FileText,
  Star,
  ShoppingCart,
} from "lucide-react";
import { productService } from "@/services/api";
import type {
  Product,
  ProductsResponse,
  CreateProductRequest,
  ProductImage,
} from "@/services/api/product";

const ITEMS_PER_PAGE = 100;

// Hard-coded categories
const CATEGORIES = [
  { id: "2", name: "Cây trồng" },
  { id: "1", name: "Phân bón" },
];

export default function AgriculturalSuppliesManagement() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<CreateProductRequest>({
    category_id: "1",
    details: {
      full_description: "",
      short_description: "",
    },
    images: [],
    inventory: {
      low_stock_threshold: 10,
      quantity_available: 0,
      quantity_damaged: 0,
      quantity_reserved: 0,
      warehouse_location: "",
    },
    name: "",
    price_retail: {
      currency_code: "VND",
      price: "0",
      sale_price: "0",
      valid_from: "",
      valid_to: "",
    },
    product_type: "Phân bón vô cơ",
    selling_type: 1,
    sku: "",
    slug: "",
    status: "active",
    unit_of_measure: "",
  });
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: currentPage,
        size: ITEMS_PER_PAGE,
        ...(searchTerm && { q: searchTerm }),
        ...(categoryFilter !== "all" && { category_id: categoryFilter }),
        ...(statusFilter !== "all" && { status: statusFilter }),
      };

      const response = await productService.getProducts(params);
      console.log("response", response);
      setProducts(response?.data?.items);
      setTotalItems(response.total);
      setTotalPages(Math.ceil(response.total / ITEMS_PER_PAGE));

      console.log("Products loaded:", response);
    } catch (err) {
      console.error("Error loading products:", err);
      setError("Không thể tải danh sách sản phẩm");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, categoryFilter, statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load products from API
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product?.name?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
      product?.sku?.toLowerCase()?.includes(searchTerm.toLowerCase()) ||
      product?.category?.name
        ?.toLowerCase()
        ?.includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || product?.category_id === categoryFilter;
    const matchesStatus =
      statusFilter === "all" || product?.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Use API pagination data instead of client-side filtering
  const currentProducts = products;

  const getStatusBadge = (status: Product["status"]) => {
    const statusConfig = {
      active: { label: "Đang bán", color: "bg-green-100 text-green-800" },
      inactive: { label: "Ngừng bán", color: "bg-red-100 text-red-800" },
      available: { label: "Đang bán", color: "bg-red-100 text-red-800" },
    };

    const config = statusConfig[status];
    return config ? (
      <Badge className={config.color}>{config.label}</Badge>
    ) : null;
  };

  const getProductTypeBadge = (type: Product["product_type"]) => {
    console.log("type", type);
    const typeConfig = {
      simple: { label: "Vật tư", color: "bg-blue-100 text-blue-800" },
      seedling: { label: "Cây giống", color: "bg-purple-100 text-purple-800" },
    };

    const config = typeConfig[type];
    return config ? (
      <Badge className={config.color}>{config.label}</Badge>
    ) : null;
  };

  const formatPrice = (price: string) => {
    return parseInt(price).toLocaleString("vi-VN") + " đ";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const handleViewDetail = async (product: Product) => {
    console.log("product", product);
    try {
      setLoading(true);
      const productDetail = await productService.getProductDetail(product.id);
      console.log("productDetail", productDetail);
      setSelectedProduct(productDetail?.data?.product);
      setIsDetailDialogOpen(true);
    } catch (err) {
      console.error("Error loading product detail:", err);
      setError("Không thể tải chi tiết sản phẩm");
      // Fallback to basic product info
      setSelectedProduct(product);
      setIsDetailDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    setProducts(products.filter((product) => product.id !== id));
  };

  const handleAddProduct = async () => {
    try {
      setLoading(true);

      // Convert image URLs to images array
      const images = imageUrls
        .filter((url) => url.trim() !== "")
        .map((url, index) => ({
          is_primary: index === 0,
          image_url: url.trim(),
        }));

      const productData = {
        ...formData,
        images,
      };

      await productService.createProduct(productData);
      setIsAddDialogOpen(false);
      resetForm();

      // Refetch the product list
      await loadProducts();

      toast({
        title: "Thành công",
        description: "Đã tạo sản phẩm mới thành công",
        variant: "default",
      });
    } catch (err) {
      console.error("Error creating product:", err);
      setError("Không thể tạo sản phẩm mới");

      toast({
        title: "Lỗi",
        description: "Không thể tạo sản phẩm mới. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = async () => {
    if (!editingProduct) return;

    try {
      setLoading(true);

      // Convert image URLs to images array
      const images = imageUrls
        .filter((url) => url.trim() !== "")
        .map((url, index) => ({
          is_primary: index === 0,
          image_url: url.trim(),
        }));

      const productData = {
        ...formData,
        images,
      };

      await productService.updateProduct(editingProduct.id, productData);
      setIsEditDialogOpen(false);
      setEditingProduct(null);
      resetForm();

      // Refetch the product list
      await loadProducts();

      toast({
        title: "Thành công",
        description: "Đã cập nhật sản phẩm thành công",
        variant: "default",
      });
    } catch (err) {
      console.error("Error updating product:", err);
      setError("Không thể cập nhật sản phẩm");

      toast({
        title: "Lỗi",
        description: "Không thể cập nhật sản phẩm. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      category_id: "1",
      details: {
        full_description: "",
        short_description: "",
      },
      images: [],
      inventory: {
        low_stock_threshold: 10,
        quantity_available: 0,
        quantity_damaged: 0,
        quantity_reserved: 0,
        warehouse_location: "",
      },
      name: "",
      price_retail: {
        currency_code: "VND",
        price: "0",
        sale_price: "0",
        valid_from: "",
        valid_to: "",
      },
      product_type: "Phân bón vô cơ",
      selling_type: 1,
      sku: "",
      slug: "",
      status: "active",
      unit_of_measure: "",
    });
    setImageUrls([""]);
  };

  const openEditDialog = async (product: Product) => {
    try {
      setLoading(true);
      const productDetail = await productService.getProductDetail(product.id);
      const apiProduct =
        (productDetail as { data?: { product?: Product } })?.data?.product ??
        productDetail;
      setEditingProduct(apiProduct);
      setFormData({
        category_id: apiProduct.category_id,
        details: {
          full_description: apiProduct.details.full_description,
          short_description: apiProduct.details.short_description,
        },
        images: apiProduct.images
          ? apiProduct.images.map((img: ProductImage) => ({
              is_primary: img.is_primary,
              image_url: img.image_url,
            }))
          : [],
        inventory: {
          low_stock_threshold: apiProduct.inventory?.low_stock_threshold || 10,
          quantity_available: apiProduct.inventory?.quantity_available || 0,
          quantity_damaged: apiProduct.inventory?.quantity_damaged || 0,
          quantity_reserved: apiProduct.inventory?.quantity_reserved || 0,
          warehouse_location: apiProduct.inventory?.warehouse_location || "",
        },
        name: apiProduct.name,
        price_retail: {
          currency_code: apiProduct.price_retail.currency_code,
          price: apiProduct.price_retail.price,
          sale_price: apiProduct.price_retail.sale_price,
          valid_from: formatDateForInput(
            apiProduct.price_retail.valid_from || ""
          ),
          valid_to: formatDateForInput(apiProduct.price_retail.valid_to || ""),
        },
        product_type: apiProduct.product_type,
        selling_type: apiProduct.selling_type,
        sku: apiProduct.sku,
        slug: apiProduct.slug,
        status: apiProduct.status,
        unit_of_measure: apiProduct.unit_of_measure,
      });

      // Set image URLs for editing
      const urls = apiProduct.images
        ? apiProduct.images.map((img: ProductImage) => img.image_url)
        : [];
      setImageUrls(urls.length > 0 ? urls : [""]);

      setIsEditDialogOpen(true);
    } catch (err) {
      console.error("Error loading product detail for editing:", err);
      setError("Không thể tải chi tiết sản phẩm để chỉnh sửa");
      // Fallback to basic product info
      setEditingProduct(product);
      setFormData({
        category_id: product.category_id,
        details: {
          full_description: product.details.full_description,
          short_description: product.details.short_description,
        },
        images: product.images
          ? product.images.map((img) => ({
              is_primary: img.is_primary,
              image_url: img.image_url,
            }))
          : [],
        inventory: {
          low_stock_threshold: product.inventory?.low_stock_threshold || 10,
          quantity_available: product.inventory?.quantity_available || 0,
          quantity_damaged: product.inventory?.quantity_damaged || 0,
          quantity_reserved: product.inventory?.quantity_reserved || 0,
          warehouse_location: product.inventory?.warehouse_location || "",
        },
        name: product.name,
        price_retail: {
          currency_code: product.price_retail.currency_code,
          price: product.price_retail.price,
          sale_price: product.price_retail.sale_price,
          valid_from: formatDateForInput(product.price_retail.valid_from || ""),
          valid_to: formatDateForInput(product.price_retail.valid_to || ""),
        },
        product_type: product.product_type,
        selling_type: product.selling_type,
        sku: product.sku,
        slug: product.slug,
        status: product.status,
        unit_of_measure: product.unit_of_measure,
      });

      const urls = product.images
        ? product.images.map((img) => img.image_url)
        : [];
      setImageUrls(urls.length > 0 ? urls : [""]);

      setIsEditDialogOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const categories = Array.from(new Set(products.map((p) => p.category.name)));

  // Helper function to get category name by ID
  const getCategoryName = (categoryId: string) => {
    const category = CATEGORIES.find((cat) => cat.id === categoryId);
    return category ? category.name : "N/A";
  };

  // Helper function to convert ISO date to HTML date input format
  const formatDateForInput = (isoDate: string) => {
    if (!isoDate) return "";
    try {
      const date = new Date(isoDate);
      return date.toISOString().split("T")[0]; // Returns YYYY-MM-DD format
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-800 flex items-center">
              <Package className="w-6 h-6 mr-2" />
              Quản lý vật tư
            </h1>
            <p className="text-green-600">Đang tải dữ liệu...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-green-600">Đang tải danh sách sản phẩm...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center">
            <Package className="w-6 h-6 mr-2" />
            Quản lý vật tư
          </h1>
          <p className="text-green-600">
            Quản lý danh sách vật tư nông nghiệp và cây giống
          </p>
          {error && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Thêm vật tư
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Thêm vật tư mới</DialogTitle>
              <DialogDescription>
                Nhập thông tin vật tư nông nghiệp mới vào hệ thống.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddProduct();
              }}
              className="space-y-4"
            >
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Tên sản phẩm *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sku">SKU *</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="category_id">Danh mục *</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn danh mục" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="product_type">Loại sản phẩm *</Label>
                  <Input
                    id="product_type"
                    value={formData.product_type}
                    onChange={(e) =>
                      setFormData({ ...formData, product_type: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unit_of_measure">Đơn vị *</Label>
                  <Input
                    id="unit_of_measure"
                    value={formData.unit_of_measure}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        unit_of_measure: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="selling_type">Loại bán *</Label>
                  <Select
                    value={formData.selling_type.toString()}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        selling_type: parseInt(value),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Bán lẻ</SelectItem>
                      <SelectItem value="2">Bán buôn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Trạng thái *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {/* <SelectItem value="available">Có sẵn</SelectItem>
                      <SelectItem value="unavailable">Không có sẵn</SelectItem> */}
                      <SelectItem value="active">Có sẵn</SelectItem>
                      <SelectItem value="unactive">Không có sẵn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <Label htmlFor="short_description">Mô tả ngắn *</Label>
                <Input
                  id="short_description"
                  value={formData.details.short_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      details: {
                        ...formData.details,
                        short_description: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="full_description">Mô tả chi tiết *</Label>
                <textarea
                  id="full_description"
                  className="w-full p-2 border rounded-md"
                  rows={3}
                  value={formData.details.full_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      details: {
                        ...formData.details,
                        full_description: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Price Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Giá gốc *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price_retail.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          price: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sale_price">Giá bán *</Label>
                  <Input
                    id="sale_price"
                    type="number"
                    value={formData.price_retail.sale_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          sale_price: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency_code">Mã tiền tệ *</Label>
                  <Input
                    id="currency_code"
                    value={formData.price_retail.currency_code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          currency_code: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="valid_from">Hiệu lực từ *</Label>
                  <Input
                    id="valid_from"
                    type="date"
                    value={formData.price_retail.valid_from}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          valid_from: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="valid_to">Hiệu lực đến *</Label>
                <Input
                  id="valid_to"
                  type="date"
                  value={formData.price_retail.valid_to}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price_retail: {
                        ...formData.price_retail,
                        valid_to: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Inventory Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quantity_available">Số lượng có sẵn *</Label>
                  <Input
                    id="quantity_available"
                    type="number"
                    value={formData.inventory.quantity_available}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_available: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="quantity_damaged">Số lượng hư hỏng *</Label>
                  <Input
                    id="quantity_damaged"
                    type="number"
                    value={formData.inventory.quantity_damaged}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_damaged: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quantity_reserved">Số lượng đã đặt *</Label>
                  <Input
                    id="quantity_reserved"
                    type="number"
                    value={formData.inventory.quantity_reserved}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_reserved: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="low_stock_threshold">
                    Ngưỡng tồn kho thấp *
                  </Label>
                  <Input
                    id="low_stock_threshold"
                    type="number"
                    value={formData.inventory.low_stock_threshold}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          low_stock_threshold: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="warehouse_location">Vị trí kho *</Label>
                <Input
                  id="warehouse_location"
                  value={formData.inventory.warehouse_location}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      inventory: {
                        ...formData.inventory,
                        warehouse_location: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Images */}
              <div>
                <Label>Hình ảnh sản phẩm</Label>
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      placeholder="URL hình ảnh"
                      value={url}
                      onChange={(e) => {
                        const newUrls = [...imageUrls];
                        newUrls[index] = e.target.value;
                        setImageUrls(newUrls);
                      }}
                    />
                    {index === 0 && (
                      <Badge variant="outline" className="px-2 py-1 text-xs">
                        Hình chính
                      </Badge>
                    )}
                    {imageUrls.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newUrls = imageUrls.filter(
                            (_, i) => i !== index
                          );
                          setImageUrls(newUrls);
                        }}
                      >
                        Xóa
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImageUrls([...imageUrls, ""])}
                  className="mt-2"
                >
                  Thêm hình ảnh
                </Button>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700"
                >
                  Thêm sản phẩm
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Product Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Chỉnh sửa sản phẩm</DialogTitle>
              <DialogDescription>
                Cập nhật thông tin sản phẩm.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleEditProduct();
              }}
              className="space-y-4"
            >
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_name">Tên sản phẩm *</Label>
                  <Input
                    id="edit_name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_sku">SKU *</Label>
                  <Input
                    id="edit_sku"
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_slug">Slug *</Label>
                  <Input
                    id="edit_slug"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_category_id">Danh mục *</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn danh mục" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_product_type">Loại sản phẩm *</Label>
                  <Input
                    id="edit_product_type"
                    value={formData.product_type}
                    onChange={(e) =>
                      setFormData({ ...formData, product_type: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_unit_of_measure">Đơn vị *</Label>
                  <Input
                    id="edit_unit_of_measure"
                    value={formData.unit_of_measure}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        unit_of_measure: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_selling_type">Loại bán *</Label>
                  <Select
                    value={formData.selling_type.toString()}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        selling_type: parseInt(value),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Bán lẻ</SelectItem>
                      <SelectItem value="2">Bán buôn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit_status">Trạng thái *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Có sẵn</SelectItem>
                      <SelectItem value="unactive">Không có sẵn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <Label htmlFor="edit_short_description">Mô tả ngắn *</Label>
                <Input
                  id="edit_short_description"
                  value={formData.details.short_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      details: {
                        ...formData.details,
                        short_description: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit_full_description">Mô tả chi tiết *</Label>
                <textarea
                  id="edit_full_description"
                  className="w-full p-2 border rounded-md"
                  rows={3}
                  value={formData.details.full_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      details: {
                        ...formData.details,
                        full_description: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Price Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_price">Giá gốc *</Label>
                  <Input
                    id="edit_price"
                    type="number"
                    value={formData.price_retail.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          price: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_sale_price">Giá bán *</Label>
                  <Input
                    id="edit_sale_price"
                    type="number"
                    value={formData.price_retail.sale_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          sale_price: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_currency_code">Mã tiền tệ *</Label>
                  <Input
                    id="edit_currency_code"
                    value={formData.price_retail.currency_code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          currency_code: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_valid_from">Hiệu lực từ *</Label>
                  <Input
                    id="edit_valid_from"
                    type="date"
                    value={formData.price_retail.valid_from}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_retail: {
                          ...formData.price_retail,
                          valid_from: e.target.value,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit_valid_to">Hiệu lực đến *</Label>
                <Input
                  id="edit_valid_to"
                  type="date"
                  value={formData.price_retail.valid_to}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price_retail: {
                        ...formData.price_retail,
                        valid_to: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Inventory Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_quantity_available">
                    Số lượng có sẵn *
                  </Label>
                  <Input
                    id="edit_quantity_available"
                    type="number"
                    value={formData.inventory.quantity_available}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_available: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_quantity_damaged">
                    Số lượng hư hỏng *
                  </Label>
                  <Input
                    id="edit_quantity_damaged"
                    type="number"
                    value={formData.inventory.quantity_damaged}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_damaged: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_quantity_reserved">
                    Số lượng đã đặt *
                  </Label>
                  <Input
                    id="edit_quantity_reserved"
                    type="number"
                    value={formData.inventory.quantity_reserved}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          quantity_reserved: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit_low_stock_threshold">
                    Ngưỡng tồn kho thấp *
                  </Label>
                  <Input
                    id="edit_low_stock_threshold"
                    type="number"
                    value={formData.inventory.low_stock_threshold}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        inventory: {
                          ...formData.inventory,
                          low_stock_threshold: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit_warehouse_location">Vị trí kho *</Label>
                <Input
                  id="edit_warehouse_location"
                  value={formData.inventory.warehouse_location}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      inventory: {
                        ...formData.inventory,
                        warehouse_location: e.target.value,
                      },
                    })
                  }
                  required
                />
              </div>

              {/* Images */}
              <div>
                <Label>Hình ảnh sản phẩm</Label>
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      placeholder="URL hình ảnh"
                      value={url}
                      onChange={(e) => {
                        const newUrls = [...imageUrls];
                        newUrls[index] = e.target.value;
                        setImageUrls(newUrls);
                      }}
                    />
                    {index === 0 && (
                      <Badge variant="outline" className="px-2 py-1 text-xs">
                        Hình chính
                      </Badge>
                    )}
                    {imageUrls.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newUrls = imageUrls.filter(
                            (_, i) => i !== index
                          );
                          setImageUrls(newUrls);
                        }}
                      >
                        Xóa
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImageUrls([...imageUrls, ""])}
                  className="mt-2"
                >
                  Thêm hình ảnh
                </Button>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700"
                >
                  Cập nhật sản phẩm
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Bộ lọc</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-green-600" />
              <Input
                placeholder="Tìm kiếm theo tên, SKU, danh mục..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="border-green-200"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="active">Đang bán</SelectItem>
                <SelectItem value="inactive">Ngừng bán</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Product Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-green-800">
              Danh sách vật tư
            </h2>
            <p className="text-green-600">
              Quản lý và theo dõi thông tin vật tư nông nghiệp
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge
              variant="outline"
              className="text-green-700 border-green-200"
            >
              {filteredProducts.length} sản phẩm
            </Badge>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {currentProducts.map((product) => (
            <Card
              key={product.id}
              className="group hover:shadow-xl transition-all duration-300 border-0 bg-white overflow-hidden relative"
            >
              {/* Product Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  {getStatusBadge(product.status)}
                </div>

                {/* Product Type Badge */}
                <div className="absolute top-3 right-3">
                  {getProductTypeBadge(product.product_type)}
                </div>

                {/* Quick Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleViewDetail(product)}
                    className="bg-white/90 hover:bg-white text-green-700 hover:text-green-800"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Xem
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-white/90 hover:bg-white text-blue-700 hover:text-blue-800"
                    onClick={() => openEditDialog(product)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Sửa
                  </Button>
                </div>
              </div>

              {/* Product Info */}
              <CardContent className="p-4 space-y-3">
                {/* Category */}
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className="text-xs text-green-700 border-green-200 bg-green-50"
                  >
                    {getCategoryName(product.category_id)}
                  </Badge>
                  <div className="flex items-center text-xs text-gray-500">
                    <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                    {product.details.rating_average || 0}
                  </div>
                </div>

                {/* Product Name */}
                <h3
                  className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors duration-200 overflow-hidden text-ellipsis whitespace-nowrap"
                  title={product.name}
                >
                  {product.name}
                </h3>

                {/* SKU */}
                <p className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
                  {product.sku}
                </p>

                {/* Price */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-green-700">
                      {formatPrice(product.price_retail.sale_price)}
                    </span>
                    {product.price_retail.price !==
                      product.price_retail.sale_price && (
                      <span className="text-sm text-gray-500 line-through">
                        {formatPrice(product.price_retail.price)}
                      </span>
                    )}
                  </div>
                  {product.price_retail.price !==
                    product.price_retail.sale_price && (
                    <div className="text-xs text-red-600 font-medium">
                      Giảm{" "}
                      {Math.round(
                        (1 -
                          parseInt(product.price_retail.sale_price) /
                            parseInt(product.price_retail.price)) *
                          100
                      )}
                      %
                    </div>
                  )}
                </div>

                {/* Unit */}
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Đơn vị: {product.unit_of_measure}</span>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                    {product.selling_type === 1 ? "Bán lẻ" : "Bán buôn"}
                  </span>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      {product.details.view_count}
                    </span>
                    <span className="flex items-center">
                      <ShoppingCart className="w-3 h-3 mr-1" />
                      {product.details.order_count}
                    </span>
                  </div>
                  <span className="text-green-600 font-medium">
                    {product.details.rating_count} đánh giá
                  </span>
                </div>
              </CardContent>

              {/* Action Buttons */}
              <div className="px-4 pb-4">
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={() => handleViewDetail(product)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Chi tiết
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
                    onClick={() => openEditDialog(product)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc chắn muốn xóa sản phẩm "{product.name}"?
                          Hành động này không thể hoàn tác.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(product.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Xóa
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {currentProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Không tìm thấy sản phẩm
            </h3>
            <p className="text-gray-500 mb-4">
              Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
            </p>
            <Button
              onClick={() => {
                setSearchInput("");
                setSearchTerm("");
                setCategoryFilter("all");
                setStatusFilter("all");
                setCurrentPage(1);
              }}
              variant="outline"
            >
              Xóa bộ lọc
            </Button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer hover:bg-green-50"
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer hover:bg-green-50 data-[active]:bg-green-600 data-[active]:text-white"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer hover:bg-green-50"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>

            <div className="text-sm text-green-600 mt-4 text-center bg-green-50 py-2 px-4 rounded-lg">
              Hiển thị {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} trong tổng số{" "}
              {totalItems} sản phẩm
            </div>
          </div>
        )}
      </div>

      {/* Product Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-green-800">
                  {selectedProduct?.name}
                </DialogTitle>
                <DialogDescription>
                  Chi tiết thông tin sản phẩm
                </DialogDescription>
              </div>
              <div className="text-right">
                <Badge
                  className={
                    selectedProduct?.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }
                >
                  {selectedProduct?.status === "active"
                    ? "Đang bán"
                    : "Ngừng bán"}
                </Badge>
              </div>
            </div>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-6">
              {/* Product Images */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedProduct.images && selectedProduct.images.length > 0 ? (
                  selectedProduct.images.map((image, index) => (
                    <div key={image.id} className="space-y-2">
                      <div className="w-full h-48 rounded-lg overflow-hidden border border-gray-200">
                        <img
                          src={image.image_url}
                          alt={image.alt_text || selectedProduct.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm text-gray-600 text-center">
                        {index === 0
                          ? "Hình ảnh chính"
                          : `Hình ảnh ${index + 1}`}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center py-8 text-gray-500">
                    Không có hình ảnh sản phẩm
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">
                      Thông tin cơ bản
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Tên sản phẩm:
                      </span>
                      <span className="text-gray-900">
                        {selectedProduct.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">SKU:</span>
                      <span className="text-gray-900 font-mono">
                        {selectedProduct.sku}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Slug:</span>
                      <span className="text-gray-900 font-mono">
                        {selectedProduct.slug}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Danh mục:
                      </span>
                      <Badge
                        variant="outline"
                        className="text-green-700 border-green-200"
                      >
                        {getCategoryName(selectedProduct.category_id)}
                      </Badge>
                    </div>
                    {/* <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Category ID:</span>
                      <span className="text-gray-900">{selectedProduct.category_id}</span>
                    </div> */}
                    {/* <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Supplier ID:</span>
                      <span className="text-gray-900">{selectedProduct.supplier_id}</span>
                    </div> */}
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Loại sản phẩm:
                      </span>
                      {getProductTypeBadge(selectedProduct.product_type)}
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Đơn vị:</span>
                      <span className="text-gray-900">
                        {selectedProduct.unit_of_measure}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Loại bán:
                      </span>
                      <Badge
                        variant="outline"
                        className="text-blue-700 border-blue-200"
                      >
                        {selectedProduct.selling_type === 1
                          ? "Bán lẻ"
                          : "Bán buôn"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Trạng thái:
                      </span>
                      {getStatusBadge(
                        selectedProduct.status as "active" | "inactive"
                      )}
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Ngày tạo:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.created_at)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Ngày cập nhật:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.updated_at)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">
                      Thông tin giá
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Giá gốc:
                      </span>
                      <span className="text-gray-900 font-mono">
                        {formatPrice(selectedProduct.price_retail.price)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Giá bán:
                      </span>
                      <span className="text-green-700 font-semibold font-mono">
                        {formatPrice(selectedProduct.price_retail.sale_price)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Tiền tệ:
                      </span>
                      <span className="text-gray-900">
                        {selectedProduct.price_retail.currency_code}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Trạng thái giá:
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          selectedProduct.price_retail.is_active
                            ? "text-green-700 border-green-200"
                            : "text-red-700 border-red-200"
                        }
                      >
                        {selectedProduct.price_retail.is_active
                          ? "Hoạt động"
                          : "Không hoạt động"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Hiệu lực từ:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.price_retail.valid_from)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Hiệu lực đến:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.price_retail.valid_to)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Ngày tạo giá:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.price_retail.created_at)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">
                        Ngày cập nhật giá:
                      </span>
                      <span className="text-gray-900">
                        {formatDate(selectedProduct.price_retail.updated_at)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Product Description */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">
                    Mô tả sản phẩm
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">
                        Mô tả ngắn:
                      </h4>
                      <p className="text-gray-600">
                        {selectedProduct.details.short_description}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">
                        Mô tả chi tiết:
                      </h4>
                      <p className="text-gray-600 whitespace-pre-line">
                        {selectedProduct.details.full_description}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">
                          Thông tin chi tiết:
                        </h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              ID chi tiết:
                            </span>
                            <span className="text-sm text-gray-900">
                              {selectedProduct.details.id}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Product ID:
                            </span>
                            <span className="text-sm text-gray-900">
                              {selectedProduct.details.product_id}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Ngày tạo:
                            </span>
                            <span className="text-sm text-gray-900">
                              {formatDate(selectedProduct.details.created_at)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Ngày cập nhật:
                            </span>
                            <span className="text-sm text-gray-900">
                              {formatDate(selectedProduct.details.updated_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Product Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">
                    Thống kê
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-700">
                        {selectedProduct.details.rating_average}
                      </div>
                      <div className="text-sm text-gray-600">
                        Đánh giá trung bình
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-700">
                        {selectedProduct.details.rating_count}
                      </div>
                      <div className="text-sm text-gray-600">
                        Số lượt đánh giá
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-700">
                        {selectedProduct.details.view_count}
                      </div>
                      <div className="text-sm text-gray-600">Lượt xem</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-700">
                        {selectedProduct.details.order_count}
                      </div>
                      <div className="text-sm text-gray-600">Số đơn hàng</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">
                    Thông tin tồn kho
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Số lượng có sẵn:
                        </span>
                        <span className="text-gray-900 font-semibold">
                          {selectedProduct.inventory?.quantity_available ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Số lượng hư hỏng:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.inventory?.quantity_damaged || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Số lượng đã đặt:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.inventory?.quantity_reserved ||
                            "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Ngưỡng tồn kho thấp:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.inventory?.low_stock_threshold ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Vị trí kho:
                        </span>
                        <span className="text-gray-900 font-mono">
                          {selectedProduct.inventory?.warehouse_location ||
                            "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          ID tồn kho:
                        </span>
                        <span className="text-gray-900">
                          {(selectedProduct.inventory as { id?: string })?.id ||
                            "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Category Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-green-800">
                    Thông tin danh mục
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Tên danh mục:
                        </span>
                        <span className="text-gray-900">
                          {getCategoryName(selectedProduct.category_id)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Mô tả:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.category?.description || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">Slug:</span>
                        <span className="text-gray-900 font-mono">
                          {selectedProduct.category?.slug || "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Trạng thái:
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            selectedProduct.category?.is_active
                              ? "text-green-700 border-green-200"
                              : "text-red-700 border-red-200"
                          }
                        >
                          {selectedProduct.category?.is_active
                            ? "Hoạt động"
                            : "Không hoạt động"}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Thứ tự:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.category?.rank || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Ngày tạo:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.category?.created_at
                            ? formatDate(selectedProduct.category.created_at)
                            : "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-600">
                          Ngày cập nhật:
                        </span>
                        <span className="text-gray-900">
                          {selectedProduct.category?.updated_at
                            ? formatDate(selectedProduct.category.updated_at)
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDetailDialogOpen(false)}
            >
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
}
