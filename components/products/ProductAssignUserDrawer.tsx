"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetBody,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllUsers } from "@/services/user.service";
import { useAssignUser } from "@/services/product.service";

interface ProductAssignUserDrawerProps {
  open: boolean;
  onClose: () => void;
  prdId: number;
}

export function ProductAssignUserDrawer({
  open,
  onClose,
  prdId,
}: ProductAssignUserDrawerProps) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const { data: result } = useGetAllUsers(1, 200);
  const users = result?.data ?? [];
  const assignMutation = useAssignUser();

  const handleSubmit = async () => {
    if (!selectedUserId) {
      toast.error("Please select a user");
      return;
    }

    try {
      await assignMutation.mutateAsync({
        userId: selectedUserId,
        prdId,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      });
      toast.success("Product assigned to user");
      setSelectedUserId("");
      setExpiresAt("");
      onClose();
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to assign product",
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Assign User</SheetTitle>
          <SheetDescription>
            Select a user to assign this product to.
          </SheetDescription>
        </SheetHeader>

        <SheetBody className="flex flex-col gap-5">
          {/* User select */}
          <div className="flex flex-col gap-1.5">
            <Label>
              User <span className="text-destructive">*</span>
            </Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a user..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex flex-col">
                      <span>{user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Expiry date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="expiresAt">Expires At (optional)</Label>
            <Input
              id="expiresAt"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty for lifetime access.
            </p>
          </div>
        </SheetBody>

        <SheetFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 px-4"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            className="h-9 px-4"
            disabled={!selectedUserId || assignMutation.isPending}
            onClick={handleSubmit}
          >
            {assignMutation.isPending ? "Assigning..." : "Assign Product"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
