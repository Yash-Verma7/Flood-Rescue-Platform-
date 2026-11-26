"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { ActionResult } from "@/actions/requests";
import { getAuthSession, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateUserRoleSchema } from "@/lib/validations";

export async function updateUserRole(input: unknown): Promise<ActionResult> {
  const session = await getAuthSession();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Admin access required." };
  }

  const parsed = updateUserRoleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid user role data." };
  }

  const { userId, role } = parsed.data;

  if (userId === session.user.id && role !== Role.ADMIN) {
    return {
      success: false,
      error: "You cannot remove your own ADMIN privileges.",
    };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    revalidatePath("/dashboard/users");
    return { success: true };
  } catch (error) {
    console.error("updateUserRole error:", error);
    return { success: false, error: "Failed to update user role." };
  }
}
