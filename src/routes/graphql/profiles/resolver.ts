import { GraphQLBoolean, GraphQLList, GraphQLNonNull } from 'graphql';
import { CreateProfileInput, ProfileFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

interface ICreateProfileInput {
  userId: string;
  memberTypeId: string;
  isMale: boolean;
  yearOfBirth: number;
}

export const ProfileQuery = {
  profiles: {
    type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(ProfileFieldsObject))),
    resolve: async (_, __, context: GraphQLContext) => context.prisma.profile.findMany(),
  },
  profile: {
    type: ProfileFieldsObject,
    args: { id: { type: new GraphQLNonNull(UUIDType) } },
    resolve: async (_, { id }: { id: string }, context: GraphQLContext) => {
      const profileType = await context.prisma.profile.findUnique({ where: { id } });
      if (!profileType) return null;
      return profileType;
    },
  },
};

export const ProfileMutation = {
  createProfile: {
    type: new GraphQLNonNull(ProfileFieldsObject),
    args: {
      dto: {
        type: new GraphQLNonNull(CreateProfileInput),
      },
    },
    resolve: async (
      _,
      { dto }: { dto: ICreateProfileInput },
      context: GraphQLContext,
    ) => {
      return context.prisma.profile.create({
        data: {
          userId: dto.userId,
          memberTypeId: dto.memberTypeId,
          isMale: dto.isMale,
          yearOfBirth: dto.yearOfBirth,
        },
      });
    },
  },
  deleteProfile: {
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
