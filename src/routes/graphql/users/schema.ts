import {} from '@fastify/type-provider-typebox';
import {
  GraphQLFloat,
  GraphQLInputObjectType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from 'graphql';
import { UUIDType } from '../types/uuid.js';
import { ProfileFieldsObject } from '../profiles/schema.js';
import { GraphQLContext } from '../context.js';
import { User } from '@prisma/client';
import { PostFieldsObject } from '../posts/schema.js';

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
    posts: {
      type: new GraphQLList(new GraphQLNonNull(PostFieldsObject)),
      resolve: async (user: User, _, context: GraphQLContext) => {
        return context.prisma.post.findMany({
          where: { authorId: user.id },
        });
      },
    },
    userSubscribedTo: {
      type: new GraphQLList(new GraphQLNonNull(UserFieldsObject)),
      resolve: async (user: User, _, context: GraphQLContext) => {
        const subscriptions = await context.prisma.subscribersOnAuthors.findMany({
          where: {
            subscriberId: user.id,
          },
          include: { author: true },
        });
        return subscriptions.map((s) => s.author);
      },
    },
    subscribedToUser: {
      type: new GraphQLList(new GraphQLNonNull(UserFieldsObject)),
      resolve: async (user: User, _, context: GraphQLContext) => {
        const subscriptions = await context.prisma.subscribersOnAuthors.findMany({
          where: {
            authorId: user.id,
          },
          include: {
            subscriber: true,
          },
        });
        return subscriptions.map((s) => s.subscriber);
      },
    },
  }),
});

export const CreateUserInput = new GraphQLInputObjectType({
  name: 'CreateUserInput',
  fields: {
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
  },
});

export const ChangeUserInput = new GraphQLInputObjectType({
  name: 'ChangeUserInput',
  fields: {
    name: { type: GraphQLString },
    balance: { type: GraphQLFloat },
  },
});
