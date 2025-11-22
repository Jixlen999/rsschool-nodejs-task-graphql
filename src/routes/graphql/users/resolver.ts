import { GraphQLList, GraphQLNonNull } from 'graphql';
import { UserFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

export const UserQuery = {
  users: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.user.findMany(),
  },
  user: {
    type: UserFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const userType = await context.prisma.user.findUnique({ where: { id } });
      if (!userType) return null;
      return userType;
    },
  },
};
