"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Product } from "@/types/product.types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { PencilEdit01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

interface ProductColumnsOptions {
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onView: (product: Product) => void;
  deletingId: number | null;
}

export function getProductColumns({
  onEdit,
  onDelete,
  onView,
  deletingId,
}: ProductColumnsOptions): ColumnDef<Product>[] {
  return [
    {
      id: "index",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    },
    {
      accessorKey: "productName",
      header: "Product Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.original.thumbnailUrl}
              alt=""
              className="size-6 rounded object-cover"
            />
          )}
          <div>
            <p className="font-medium text-gray-900">{row.original.productName}</p>
            <p className="text-xs text-muted-foreground">{row.original.productId}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "displayName",
      header: "Display Name",
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ getValue }) => {
        const price = getValue<number>();
        return (
          <span className="font-mono text-xs">
            {price === 0 ? "Free" : `₹${(price / 100).toFixed(2)}`}
          </span>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ getValue }) => <StatusBadge isActive={getValue<boolean>()} />,
    },
    {
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ getValue }) => (
        <span className="text-muted-foreground text-xs">
          {new Date(getValue<string>()).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs text-primary hover:text-primary"
              onClick={() => onView(product)}
            >
              View
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(product)}
            >
              <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
            </Button>
            <DeleteDialog
              name={product.productName}
              onConfirm={() => onDelete(product)}
              isLoading={deletingId === product.prdId}
            />
          </div>
        );
      },
    },
  ];
}
