"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, PencilEdit01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductContentBuilder } from "@/components/products/ProductContentBuilder";
import { ProductUsersTable } from "@/components/products/ProductUsersTable";
import { ProductDrawer } from "@/components/products/ProductDrawer";
import { useGetProductById } from "@/services/product.service";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const prdId = Number(params.prdId);
  const [editOpen, setEditOpen] = useState(false);

  const { data: product, isLoading } = useGetProductById(prdId);

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb + back */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1 text-muted-foreground hover:text-foreground"
          onClick={() => router.push("/products")}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          Products
        </Button>
      </div>

      {/* Product info header */}
      <div className="flex items-start justify-between">
        <div>
          {isLoading ? (
            <div className="h-6 w-48 bg-muted rounded animate-pulse" />
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground">
                  {product?.productId}
                </span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                    product?.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {product?.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <h1 className="text-xl font-semibold mt-0.5">
                {product?.displayName}
              </h1>
              {product?.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {product.description}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Price:{" "}
                {product?.price === 0
                  ? "Free"
                  : `₹${((product?.price ?? 0) / 100).toFixed(2)}`}
              </p>
            </>
          )}
        </div>

        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 text-xs"
          onClick={() => setEditOpen(true)}
        >
          <HugeiconsIcon icon={PencilEdit01Icon} className="size-4" />
          Edit
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="content">
        <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent h-auto p-0 gap-0">
          <TabsTrigger
            value="content"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 pb-2"
          >
            Content
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 pb-2"
          >
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="mt-4">
          <ProductContentBuilder prdId={prdId} />
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <ProductUsersTable prdId={prdId} />
        </TabsContent>
      </Tabs>

      {/* Edit drawer */}
      <ProductDrawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        product={product}
      />
    </div>
  );
}
