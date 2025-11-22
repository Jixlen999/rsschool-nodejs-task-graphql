import { GraphQLList, GraphQLNonNull } from 'graphql';
import { ProfileFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';

export const ProfileQuery = {
  profiles: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(ProfileFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.profile.findMany(),
  },
};
