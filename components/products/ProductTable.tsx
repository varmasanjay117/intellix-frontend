"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/TableSkeleton";
import { ProductDrawer } from "./ProductDrawer";
import { getProductColumns } from "./ProductColumns";
import { useGetAllProducts, useDeleteProduct } from "@/services/product.service";
import { Product } from "@/types/product.types";

interface ProductTableProps {
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function ProductTable({
  drawerOpen,
  onCloseDrawer,
  onOpenDrawer,
}: ProductTableProps) {
  const router = useRouter();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: result, isLoading } = useGetAllProducts(page);
  const products = result?.data;
  const pagination = result?.pagination;
  const deleteMutation = useDeleteProduct();

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
  };

  const handleCloseDrawer = () => {
    setEditingProduct(null);
    onCloseDrawer();
  };

  const handleDelete = async (product: Product) => {
    setDeletingId(product.prdId);
    try {
      await deleteMutation.mutateAsync(product.prdId);
      toast.success(`"${product.productName}" deleted successfully`);
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  const handleView = (product: Product) => {
    router.push(`/products/${product.prdId}`);
  };

  const columns = getProductColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    onView: handleView,
    deletingId,
  });

  if (isLoading) return <TableSkeleton rows={5} cols={7} />;

  return (
    <>
      {products && products.length > 0 ? (
        <DataTable
          columns={columns}
          data={products}
          searchKey="productName"
          searchPlaceholder="Search products..."
          pagination={pagination}
          onPageChange={setPage}
        />
      ) : (
        <EmptyState
          title="No products found"
          description="Get started by creating your first product."
          actionLabel="Add Product"
          onAction={onOpenDrawer}
        />
      )}

      <ProductDrawer
        open={drawerOpen || !!editingProduct}
        onClose={handleCloseDrawer}
        product={editingProduct}
      />
    </>
  );
}
