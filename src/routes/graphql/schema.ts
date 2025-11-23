import { GraphQLObjectType, GraphQLSchema } from 'graphql';
import { MemberTypeQuery } from './member-types/resolver.js';
import { UserMutation, UserQuery } from './users/resolver.js';
import { ProfileMutation, ProfileQuery } from './profiles/resolver.js';
import { PostMutation, PostQuery } from './posts/resolver.js';

const Query = new GraphQLObjectType({
  name: 'Query',
  fields: {
    ...MemberTypeQuery,
    ...PostQuery,
    ...ProfileQuery,
    ...UserQuery,
  },
});

const Mutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    ...PostMutation,
    ...UserMutation,
    ...ProfileMutation,
  },
});

export const schema = new GraphQLSchema({
  query: Query,
  mutation: Mutation,
});
