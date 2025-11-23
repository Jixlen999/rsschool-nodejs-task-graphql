import { GraphQLBoolean, GraphQLError, GraphQLList, GraphQLNonNull } from 'graphql';
import { ChangeProfileInput, CreateProfileInput, ProfileFieldsObject } from './schema.js';
import type { GraphQLContext } from '../context.js';
import { UUIDType } from '../types/uuid.js';

interface ICreateProfileInput {
  userId: string;
  memberTypeId: string;
  isMale: boolean;
  yearOfBirth: number;
}

interface IChangeProfileInput {
  id: string;
  dto: {
    userId: string;
    memberTypeId: string;
    isMale: boolean;
    yearOfBirth: number;
  };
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
        await context.prisma.profile.delete({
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
  changeProfile: {
    type: new GraphQLNonNull(ProfileFieldsObject),
    args: {
      id: {
        type: new GraphQLNonNull(UUIDType),
      },
      dto: {
        type: new GraphQLNonNull(ChangeProfileInput),
      },
    },
    resolve: async (_, { id, dto }: IChangeProfileInput, context: GraphQLContext) => {
      const exists = await context.prisma.profile.findUnique({
        where: {
          id,
        },
      });

      if (!exists) {
        throw new GraphQLError('Post with provided id does bot exist', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return context.prisma.profile.update({
        where: {
          id,
        },
        data: dto,
      });
    },
  },
};
