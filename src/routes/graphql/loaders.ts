import DataLoader from 'dataloader';
import { PrismaClient, User, Post, Profile, MemberType } from '@prisma/client';

export interface GraphQLLoaders {
  postsByUserId: DataLoader<string, Post[]>;
  profilesByUserId: DataLoader<string, Profile | null>;
  userSubscribedToByUserId: DataLoader<string, User[]>;
  subscribedToUserByUserId: DataLoader<string, User[]>;
  memberTypeById: DataLoader<string, MemberType>;
}

export function createLoaders(prisma: PrismaClient) {
  return {
    postsByUserId: new DataLoader<string, Post[]>(async (userIds) => {
      const posts = await prisma.post.findMany({
        where: { authorId: { in: userIds as string[] } },
      });

      const result: Post[][] = userIds.map((id) =>
        posts.filter((p) => p.authorId === id),
      );

      return result;
    }),
    profilesByUserId: new DataLoader<string, Profile | null>(async (userIds) => {
      const profiles = await prisma.profile.findMany({
        where: { userId: { in: userIds as string[] } },
      });

      const result: (Profile | null)[] = userIds.map(
        (id) => profiles.find((p) => p.userId === id) ?? null,
      );

      return result;
    }),
    userSubscribedToByUserId: new DataLoader<string, User[]>(async (userIds) => {
      const subs = await prisma.subscribersOnAuthors.findMany({
        where: { subscriberId: { in: userIds as string[] } },
        include: { author: true },
      });

      const result: User[][] = userIds.map((id) =>
        subs.filter((s) => s.subscriberId === id).map((s) => s.author),
      );

      return result;
    }),
    subscribedToUserByUserId: new DataLoader<string, User[]>(async (userIds) => {
      const subs = await prisma.subscribersOnAuthors.findMany({
        where: { authorId: { in: userIds as string[] } },
        include: { subscriber: true },
      });

      const result: User[][] = userIds.map((id) =>
        subs.filter((s) => s.authorId === id).map((s) => s.subscriber),
      );

      return result;
    }),
    memberTypeById: new DataLoader<string, MemberType>(async (ids) => {
      const memberTypes = await prisma.memberType.findMany({
        where: { id: { in: ids as string[] } },
      });

      return ids.map((id) => memberTypes.find((mt) => mt.id === id)!);
    }),
  };
}
