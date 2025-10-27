import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { Policy } from "@/services/api/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Loader2, Shield, Users, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const ITEMS_PER_PAGE = 10;

export default function PolicyManagement() {
  const { getPolicies, createPolicy, deletePolicy, getRoles } = useAuth();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [filteredPolicies, setFilteredPolicies] = useState<Policy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] = useState<Policy | null>(null);
  const [roles, setRoles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    role: "",
    resource: "",
    action: "post",
  });

  // Fetch policies on component mount
  useEffect(() => {
    fetchPolicies();
  }, []);

  // Fetch roles when dialog opens
  useEffect(() => {
    if (isDialogOpen) {
      fetchRoles();
    }
  }, [isDialogOpen]);

  // Filter policies when search or role filter changes
  useEffect(() => {
    filterPolicies();
  }, [searchTerm, roleFilter, policies]);

  const fetchPolicies = async () => {
    setIsLoading(true);
    try {
      const policiesList = await getPolicies();
      setPolicies(policiesList);
      setFilteredPolicies(policiesList);
    } catch (error) {
      console.error("Error fetching policies:", error);
      toast.error("Lỗi tải danh sách policies", {
        description: "Không thể tải danh sách policies. Vui lòng thử lại.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (error) {
      console.error("Error fetching roles:", error);
      toast.error("Lỗi", { description: "Không thể tải danh sách vai trò" });
    }
  };

  const handleAddPolicy = () => {
    setFormData({
      role: "",
      resource: "",
      action: "post",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.role || !formData.resource) {
      toast.error("Lỗi", { description: "Vui lòng điền đầy đủ thông tin" });
      return;
    }

    setIsLoading(true);
    try {
      await createPolicy(formData);
      toast.success("Thành công", { description: "Thêm policy thành công" });
      setIsDialogOpen(false);
      await fetchPolicies();
      setFormData({
        role: "",
        resource: "",
        action: "post",
      });
    } catch (error) {
      console.error("Error creating policy:", error);
      toast.error("Lỗi", { description: "Không thể thêm policy" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (policy: Policy) => {
    setPolicyToDelete(policy);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!policyToDelete) return;

    setIsLoading(true);
    try {
      await deletePolicy({ id: policyToDelete.id });
      toast.success("Thành công", { description: "Xóa policy thành công" });
      setIsDeleteDialogOpen(false);
      setPolicyToDelete(null);
      await fetchPolicies();
    } catch (error) {
      console.error("Error deleting policy:", error);
      toast.error("Lỗi", { description: "Không thể xóa policy" });
    } finally {
      setIsLoading(false);
    }
  };

  const filterPolicies = () => {
    let filtered = [...policies];

    // Filter by role
    if (roleFilter !== "all") {
      filtered = filtered.filter((policy) => policy.role === roleFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (policy) =>
          policy.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
          policy.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          policy.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPolicies(filtered);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "default";
      case "farmer":
        return "secondary";
      case "supplier":
        return "outline";
      default:
        return "secondary";
    }
  };

  const getRoleColors = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "farmer":
        return "bg-green-100 text-green-800 border-green-200";
      case "supplier":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case "*":
        return "Tất cả";
      case "post":
        return "Thêm";
      case "put":
        return "Sửa";
      case "delete":
        return "Xóa";
      case "get":
        return "Đọc";
      default:
        return action;
    }
  };

  // Get unique roles from policies
  const uniqueRoles = Array.from(new Set(policies.map((p) => p.role)));

  // Get stats
  const totalPolicies = policies.length;
  const adminPolicies = policies.filter((p) => p.role === "admin").length;
  const farmerPolicies = policies.filter((p) => p.role === "farmer").length;
  const supplierPolicies = policies.filter((p) => p.role === "supplier").length;

  // Pagination logic
  const totalPages = Math.ceil(filteredPolicies.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPolicies = filteredPolicies.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-green-800">
            Quản lý chính sách
          </h1>
          <p className="text-gray-600">
            Quản lý và xem danh sách các policies của hệ thống
          </p>
        </div>
        <Button
          onClick={handleAddPolicy}
          className="bg-green-600 hover:bg-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Thêm Policy
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tổng số policies
            </CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">
              {totalPolicies}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Admin Policies
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-800">
              {adminPolicies}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Farmer Policies
            </CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">
              {farmerPolicies}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Supplier Policies
            </CardTitle>
            <Users className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-800">
              {supplierPolicies}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <Label htmlFor="search">Tìm kiếm</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm kiếm theo resource, action, role..."
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-48">
              <Label htmlFor="roleFilter">Lọc theo role</Label>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {uniqueRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Policies Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            Danh sách policies ({filteredPolicies.length})
          </CardTitle>
          <CardDescription>
            Danh sách tất cả các policies trong hệ thống được phân theo role
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-green-600" />
            </div>
          ) : filteredPolicies.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">
                Không có policies nào được tìm thấy
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead className="w-[100px]">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentPolicies.map((policy) => (
                  <TableRow key={policy.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono">{policy.id}</TableCell>
                    <TableCell>
                      <Badge
                        variant={getRoleBadgeVariant(policy.role)}
                        className={getRoleColors(policy.role)}
                      >
                        {policy.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {policy.resource}
                      </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getActionLabel(policy.action)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(policy)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                  Hiển thị {startIndex + 1} -{" "}
                  {Math.min(endIndex, filteredPolicies.length)} trong tổng số{" "}
                  {filteredPolicies.length} policies
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      {/* Create Policy Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Thêm Policy Mới</DialogTitle>
            <DialogDescription>
              Điền thông tin để tạo policy mới cho hệ thống.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="role">Vai trò</Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData({ ...formData, role: value })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.name} value={role.name}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="resource">Resource</Label>
              <Input
                id="resource"
                value={formData.resource}
                onChange={(e) =>
                  setFormData({ ...formData, resource: e.target.value })
                }
                placeholder="VD: /api/v3/auth/"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="action">Action</Label>
              <Select
                value={formData.action}
                onValueChange={(value) =>
                  setFormData({ ...formData, action: value })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Chọn action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="*">Tất cả</SelectItem>
                  <SelectItem value="post">Thêm</SelectItem>
                  <SelectItem value="get">Đọc</SelectItem>
                  <SelectItem value="put">Sửa</SelectItem>
                  <SelectItem value="delete">Xóa</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang thêm...
                </>
              ) : (
                "Thêm Policy"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Policy AlertDialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa policy</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa policy này không? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPolicyToDelete(null)}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
