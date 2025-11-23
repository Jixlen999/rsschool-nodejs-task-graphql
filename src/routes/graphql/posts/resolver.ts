import { GraphQLBoolean, GraphQLError, GraphQLList, GraphQLNonNull } from 'graphql';
import { ChangePostInput, CreatePostInput, PostFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

interface ICreatePostInput {
  authorId: string;
  title: string;
  content: string;
}

interface IChangePostInput {
  id: string;
  dto: {
    authorId: string;
    title: string;
    content: string;
  };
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
  changePost: {
    type: new GraphQLNonNull(PostFieldsObject),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
      dto: {
        type: new GraphQLNonNull(ChangePostInput),
      },
    },
    resolve: async (_, { id, dto }: IChangePostInput, context: GraphQLContext) => {
      const exists = await context.prisma.post.findUnique({
        where: {
          id,
        },
      });

      if (!exists) {
        throw new GraphQLError('Post with provided id does bot exist', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return context.prisma.post.update({
        where: {
          id,
        },
        data: dto,
      });
    },
  },
};
