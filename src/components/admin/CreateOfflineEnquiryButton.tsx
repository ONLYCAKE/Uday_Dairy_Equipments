"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import {
  OfflineEnquiryModal,
  CustomerOption,
  ProductOption,
} from "./OfflineEnquiryModal";
import { StaffOption } from "./CustomerFormModal";

export function CreateOfflineEnquiryButton({
  isOwner,
  staffUsers,
  products,
  customers,
}: {
  isOwner: boolean;
  staffUsers: StaffOption[];
  products: ProductOption[];
  customers: CustomerOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#125d49]"
      >
        <Plus className="w-4 h-4" />
        Create Enquiry
      </button>

      <OfflineEnquiryModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => router.refresh()}
        isOwner={isOwner}
        staffUsers={staffUsers}
        products={products}
        customers={customers}
      />
    </>
  );
}
