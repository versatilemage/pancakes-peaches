import "server-only";

import { getCompanionForEmail } from "@/lib/companions";
import { prisma } from "@/lib/prisma";

const diaryName = process.env.DIARY_NAME ?? "Our Story";
const diaryTimezone = process.env.DIARY_TIMEZONE ?? "Asia/Kolkata";

export async function ensureDiaryMembership(input: {
  googleSubjectId: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
}) {
  const email = input.email.trim().toLowerCase();
  const companion = getCompanionForEmail(email);

  const user = await prisma.user.upsert({
    where: { googleSubjectId: input.googleSubjectId },
    update: {
      email,
      displayName: input.displayName,
      avatarUrl: input.avatarUrl ?? null,
      companion,
    },
    create: {
      googleSubjectId: input.googleSubjectId,
      email,
      displayName: input.displayName,
      avatarUrl: input.avatarUrl ?? null,
      companion,
    },
  });

  const diary =
    (await prisma.diary.findFirst({
      orderBy: { createdAt: "asc" },
    })) ??
    (await prisma.diary.create({
      data: {
        name: diaryName,
        timezone: diaryTimezone,
      },
    }));

  await prisma.diaryMember.upsert({
    where: {
      diaryId_userId: {
        diaryId: diary.id,
        userId: user.id,
      },
    },
    update: {},
    create: {
      diaryId: diary.id,
      userId: user.id,
    },
  });

  return { user, diary };
}

export async function getDiaryMembership(userId: string) {
  return prisma.diaryMember.findFirst({
    where: { userId },
    include: {
      diary: true,
      user: true,
    },
  });
}
