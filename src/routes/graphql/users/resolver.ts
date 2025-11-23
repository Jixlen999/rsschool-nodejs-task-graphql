import { GraphQLBoolean, GraphQLError, GraphQLList, GraphQLNonNull } from 'graphql';
import { CreateUserInput, ChangeUserInput, UserFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';
import { parseResolveInfo, ResolveTree } from 'graphql-parse-resolve-info';
import type { GraphQLResolveInfo } from 'graphql';
import { Prisma } from '@prisma/client';

interface ICreateUserInput {
  name: string;
  balance: number;
}

interface IChangeUserInput {
  id: string;
  dto: {
    name: string;
    balance: number;
  };
}

interface UserResolveFields {
  [key: string]: ResolveTree;
}

export const UserQuery = {
  users: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserFieldsObject))),
    resolve: async (_, __, context: GraphQLContext, info: GraphQLResolveInfo) => {
      const parsed = parseResolveInfo(info);
      const fields = (parsed?.fieldsByTypeName?.User ?? {}) as UserResolveFields;
      const include: Prisma.UserInclude = {};

      if (fields.userSubscribedTo) include.userSubscribedTo = true;
      if (fields.subscribedToUser) include.subscribedToUser = true;
      if (fields.profile) include.profile = true;
      if (fields.posts) include.posts = true;

      return context.prisma.user.findMany({ include });
    },
  },
  user: {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    type: UserFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const userType = await context.prisma.user.findUnique({ where: { id } });
      if (!userType) return null;
      return userType;
    },
  },
};

export const UserMutation = {
  createUser: {
    type: new GraphQLNonNull(UserFieldsObject),
    args: {
      dto: {
        type: new GraphQLNonNull(CreateUserInput),
      },
    },
    resolve: async (_, { dto }: { dto: ICreateUserInput }, context: GraphQLContext) => {
      return context.prisma.user.create({
        data: {
          name: dto.name,
          balance: dto.balance,
        },
      });
    },
  },
  deleteUser: {
    type: new GraphQLNonNull(GraphQLBoolean),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
    },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      try {
        await context.prisma.user.delete({
          where: {
            id,
          },
        });
        return true;
      } catch (error) {
        return false;
      }
    },
  },
  changeUser: {
    type: new GraphQLNonNull(UserFieldsObject),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
      dto: {
        type: new GraphQLNonNull(ChangeUserInput),
      },
    },
    resolve: async (_, { id, dto }: IChangeUserInput, context: GraphQLContext) => {
      const exists = await context.prisma.user.findUnique({
        where: {
          id,
        },
      });

      if (!exists) {
        throw new GraphQLError('Post with provided id does bot exist', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return context.prisma.user.update({
        where: {
          id,
        },
        data: dto,
      });
    },
  },
  subscribeTo: {
    type: new GraphQLNonNull(GraphQLBoolean),
    args: {
      userId: {
        type: new GraphQLNonNull(UUIDType),
      },
      authorId: {
        type: new GraphQLNonNull(UUIDType),
      },
    },
    resolve: async (
      _,
      { userId, authorId }: { userId: string; authorId: string },
      context: GraphQLContext,
    ) => {
      if (userId === authorId) return false;

      try {
        await context.prisma.subscribersOnAuthors.upsert({
          where: {
            subscriberId_authorId: { subscriberId: userId, authorId },
          },
          create: { subscriberId: userId, authorId },
          update: {},
        });
        return true;
      } catch (error) {
        return false;
      }
    },
  },
  unsubscribeFrom: {
    type: new GraphQLNonNull(GraphQLBoolean),
    args: {
      userId: {
        type: new GraphQLNonNull(UUIDType),
      },
      authorId: {
        type: new GraphQLNonNull(UUIDType),
      },
    },
    resolve: async (
      _,
      { userId, authorId }: { userId: string; authorId: string },
      context: GraphQLContext,
    ) => {
      const exists = await context.prisma.subscribersOnAuthors.findUnique({
        where: { subscriberId_authorId: { subscriberId: userId, authorId } },
      });

      if (!exists) return false;

      await context.prisma.subscribersOnAuthors.delete({
        where: { subscriberId_authorId: { subscriberId: userId, authorId } },
      });

      return true;
    },
  },
};
