import { GraphQLBoolean, GraphQLList, GraphQLNonNull } from 'graphql';
import { CreatePostInput, PostFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

interface ICreatePostInput {
  authorId: string;
  title: string;
  content: string;
}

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

export const PostMutation = {
  createPost: {
    type: new GraphQLNonNull(PostFieldsObject),
    args: {
      dto: {
        type: new GraphQLNonNull(CreatePostInput),
      },
    },
    resolve: async (_, { dto }: { dto: ICreatePostInput }, context: GraphQLContext) => {
      return context.prisma.post.create({
        data: {
          authorId: dto.authorId,
          title: dto.title,
          content: dto.content,
        },
      });
    },
  },
  deletePost: {
    type: new GraphQLNonNull(GraphQLBoolean),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
    },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      try {
        await context.prisma.post.delete({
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
};
