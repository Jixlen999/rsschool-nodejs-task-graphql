import { GraphQLList, GraphQLNonNull } from 'graphql';
import { ProfileFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

export const ProfileQuery = {
  profiles: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(ProfileFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.profile.findMany(),
  },
  profile: {
    type: ProfileFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const profileType = await context.prisma.profile.findUnique({ where: { id } });
      if (!profileType) return null;
      return profileType;
    },
  },
};
