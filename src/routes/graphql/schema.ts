import { GraphQLObjectType, GraphQLSchema } from 'graphql';
import { MemberTypeQuery } from './member-types/resolver.js';
import { UserQuery } from './users/resolver.js';
import { ProfileQuery } from './profiles/resolver.js';
import { PostQuery } from './posts/resolver.js';

const Query = new GraphQLObjectType({
  name: 'Query',
  fields: {
    ...MemberTypeQuery,
    ...PostQuery,
    ...ProfileQuery,
    ...UserQuery,
  },
});

export const schema = new GraphQLSchema({
  query: Query,
});
