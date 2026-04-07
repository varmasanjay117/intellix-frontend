"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProductTable } from "@/components/products/ProductTable";

export default function ProductsPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Products"
        description="Manage your learning products and assign them to users"
        actionLabel="Add Product"
        onAction={() => setDrawerOpen(true)}
      />
      <ProductTable
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onOpenDrawer={() => setDrawerOpen(true)}
      />
    </div>
  );
}
