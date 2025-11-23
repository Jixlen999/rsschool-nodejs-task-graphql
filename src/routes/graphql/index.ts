import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import { parse, validate, execute, GraphQLError } from 'graphql';
import depthLimit from 'graphql-depth-limit';
import { GraphQLContext } from './context.js';
import { schema } from './schema.js';
import { createLoaders } from './loaders.js';

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  fastify.route({
    url: '/',
    method: 'POST',
    schema: {
      ...createGqlResponseSchema,
      response: {
        200: gqlResponseSchema,
      },
    },
    async handler(req) {
      const context: GraphQLContext = {
        prisma,
        loaders: createLoaders(prisma),
      };
      try {
        const document = parse(req.body.query);

        const validationErrors = validate(schema, document, [depthLimit(5)]);

        if (validationErrors.length > 0) {
          return { errors: validationErrors };
        }

        const result = await execute({
          schema: schema,
          document,
          contextValue: context,
          variableValues: req.body.variables,
        });

        return result;
      } catch (err) {
        return {
          errors: [err instanceof GraphQLError ? err : new GraphQLError(String(err))],
        };
      }
    },
  });
};

export default plugin;
