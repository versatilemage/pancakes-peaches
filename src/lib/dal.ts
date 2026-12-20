import "server-only";

import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAllowedEmail } from "@/lib/allowlist";
import { getCompanionForEmail } from "@/lib/companions";
import { getDiaryMembership } from "@/modules/diary/membership";

export const getCurrentSession = cache(async () => {
  await io();
  return auth();
});

export const requireDiaryMember = cache(async () => {
  await io();
  const session = await getCurrentSession();
  const email = session?.user?.email;
  const userId = session?.user?.id;

  if (!session?.user || !userId || !email) {
    redirect("/sign-in");
  }

  if (!isAllowedEmail(email)) {
    redirect("/unauthorized");
  }

  const membership = await getDiaryMembership(userId);

  if (!membership) {
    redirect("/unauthorized");
  }

  return {
    user: {
      id: membership.user.id,
      email: membership.user.email,
      displayName: membership.user.displayName,
      avatarUrl: membership.user.avatarUrl,
      companion:
        membership.user.companion ?? getCompanionForEmail(membership.user.email),
    },
    diary: {
      id: membership.diary.id,
      name: membership.diary.name,
      timezone: membership.diary.timezone,
    },
  };
});
