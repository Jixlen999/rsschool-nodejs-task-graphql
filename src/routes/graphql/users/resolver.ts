import { GraphQLBoolean, GraphQLList, GraphQLNonNull } from 'graphql';
import { CreateUserInput, UserFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

interface ICreateUserInput {
  name: string;
  balance: number;
}

export const UserQuery = {
  users: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(UserFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.user.findMany(),
  },
  user: {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    type: UserFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const userType = await context.prisma.user.findUnique({ where: { id } });
      if (!userType) return null;
      return userType;
    },
  },
};

export const UserMutation = {
  createUser: {
    type: new GraphQLNonNull(UserFieldsObject),
    args: {
      dto: {
        type: new GraphQLNonNull(CreateUserInput),
      },
    },
    resolve: async (_, { dto }: { dto: ICreateUserInput }, context: GraphQLContext) => {
      return context.prisma.user.create({
        data: {
          name: dto.name,
          balance: dto.balance,
        },
      });
    },
  },
  deleteUser: {
    type: new GraphQLNonNull(GraphQLBoolean),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
    },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      try {
        await context.prisma.user.delete({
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
