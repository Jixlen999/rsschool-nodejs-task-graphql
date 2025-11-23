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
  name: 'User',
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
      resolve: (user: User, _, context: GraphQLContext) => {
        return context.loaders.profilesByUserId.load(user.id);
      },
    },
    posts: {
      type: new GraphQLList(new GraphQLNonNull(PostFieldsObject)),
      resolve: (user: User, _, context: GraphQLContext) => {
        return context.loaders.postsByUserId.load(user.id);
      },
    },
    userSubscribedTo: {
      type: new GraphQLList(new GraphQLNonNull(UserFieldsObject)),
      resolve: (
        user: User & { userSubscribedTo?: User[] },
        _,
        context: GraphQLContext,
      ) => {
        if (user.userSubscribedTo !== undefined) {
          return user.userSubscribedTo.filter((user) => user && user.id);
        }
        return context.loaders.userSubscribedToByUserId.load(user.id);
      },
    },
    subscribedToUser: {
      type: new GraphQLList(new GraphQLNonNull(UserFieldsObject)),
      resolve: (
        user: User & { subscribedToUser?: User[] },
        _,
        context: GraphQLContext,
      ) => {
        if (user.subscribedToUser !== undefined) {
          return user.subscribedToUser.filter((u) => u && u.id);
        }
        return context.loaders.subscribedToUserByUserId.load(user.id);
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
