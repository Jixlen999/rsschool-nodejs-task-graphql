import { GraphQLList, GraphQLNonNull } from 'graphql';
import { PostFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';

export const PostQuery = {
  posts: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PostFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.post.findMany(),
  },
};
