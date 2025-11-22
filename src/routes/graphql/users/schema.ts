import {} from '@fastify/type-provider-typebox';
import { GraphQLFloat, GraphQLNonNull, GraphQLObjectType, GraphQLString } from 'graphql';
import { UUIDType } from '../types/uuid.js';
import { ProfileFieldsObject } from '../profiles/schema.js';
import { GraphQLContext } from '../context.js';
import { User } from '@prisma/client';

export const UserFieldsObject = new GraphQLObjectType({
  name: 'user',
  fields: () => ({
    id: {
      type: new GraphQLNonNull(UUIDType),
    },
    name: {
      type: new GraphQLNonNull(GraphQLString),
    },
    balance: {
      type: new GraphQLNonNull(GraphQLFloat),
    },
    profile: {
      type: ProfileFieldsObject,
      resolve: async (user: User, _, context: GraphQLContext) => {
        return context.prisma.profile.findUnique({
          where: { userId: user.id },
        });
      },
    },
  }),
});
