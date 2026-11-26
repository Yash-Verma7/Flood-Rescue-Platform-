import { redirect } from "next/navigation";
import { NewRequestForm } from "@/components/forms/NewRequestForm";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewRescueRequestPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/request/new");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { phone: true },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Submit Emergency Rescue Request
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Provide accurate location and emergency severity so rescue teams can reach you quickly.
        </p>
      </div>

      <NewRequestForm defaultPhone={user?.phone || ""} />
    </div>
  );
}
