"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, XCircle } from "lucide-react";
import { cancelMyRequest } from "@/actions/requests";
import { useToast } from "@/components/providers/Providers";

export function CancelRequestButton({ requestId }: { requestId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    setLoading(true);
    const res = await cancelMyRequest(requestId);
    if (!res.success) {
      showToast(res.error || "Could not cancel request.", "error");
      setLoading(false);
      return;
    }

    showToast("Rescue request cancelled.", "success");
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={loading}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-sm font-semibold transition-colors disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <XCircle className="w-4 h-4" />
      )}
      Cancel Request
    </button>
  );
}
