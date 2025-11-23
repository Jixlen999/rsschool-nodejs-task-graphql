import type { PrismaClient } from '@prisma/client';
import { GraphQLLoaders } from './loaders.js';

export interface GraphQLContext {
  prisma: PrismaClient;
  loaders: GraphQLLoaders;
}
