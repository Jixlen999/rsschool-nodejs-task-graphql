import { GraphQLList, GraphQLNonNull } from 'graphql';
import { MemberTypeFieldsObject, MemberTypeIdEnum } from './schema.js';
import type { GraphQLContext } from '../context.js';

export const MemberTypeQuery = {
  memberTypes: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(MemberTypeFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) =>
      context.prisma.memberType.findMany(),
  },

  memberType: {
    type: MemberTypeFieldsObject,
    args: { id: { type: new GraphQLNonNull(MemberTypeIdEnum) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const memberType = await context.prisma.memberType.findUnique({ where: { id } });
      if (!memberType) return null;
      return memberType;
    },
  },
};
