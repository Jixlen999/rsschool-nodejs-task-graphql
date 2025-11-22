import { GraphQLBoolean, GraphQLInt, GraphQLNonNull, GraphQLObjectType } from 'graphql';
import { UUIDType } from '../types/uuid.js';
import { MemberTypeFieldsObject } from '../member-types/schema.js';
import { GraphQLContext } from '../context.js';
import { Profile } from '@prisma/client';

export const ProfileFieldsObject = new GraphQLObjectType({
  name: 'profile',
  fields: () => ({
    id: {
      type: new GraphQLNonNull(UUIDType),
    },
    isMale: {
      type: new GraphQLNonNull(GraphQLBoolean),
    },
    yearOfBirth: {
      type: new GraphQLNonNull(GraphQLInt),
    },
    userId: {
      type: new GraphQLNonNull(UUIDType),
    },
    memberTypeId: {
      type: new GraphQLNonNull(UUIDType),
    },
    memberType: {
      type: MemberTypeFieldsObject,
      resolve: async (profile: Profile, _, context: GraphQLContext) => {
        return context.prisma.memberType.findUnique({
          where: {
            id: profile.memberTypeId,
          },
        });
      },
    },
  }),
});
