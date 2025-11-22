import { GraphQLList, GraphQLNonNull } from 'graphql';
import { UserFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';

export const UserQuery = {
  users: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.user.findMany(),
  },
};
