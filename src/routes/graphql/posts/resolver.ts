import { GraphQLList, GraphQLNonNull } from 'graphql';
import { PostFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

export const PostQuery = {
  posts: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.post.findMany(),
  },
  post: {
    type: PostFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const postType = await context.prisma.post.findUnique({ where: { id } });
      if (!postType) return null;
      return postType;
    },
  },
};
