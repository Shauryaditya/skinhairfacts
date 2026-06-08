/**
 * reaction controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::reaction.reaction', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be logged in to react.');
    }

    const data = ctx.request.body?.data ?? {};

    if (!data.post) {
      return ctx.badRequest('A reaction must belong to a post.');
    }

    const existingReaction = await strapi.db.query('api::reaction.reaction').findOne({
      where: {
        user: user.id,
        post: data.post,
        type: data.type ?? 'like',
      },
    });

    if (existingReaction) {
      return ctx.conflict('You have already added this reaction.');
    }

    ctx.request.body = {
      ...ctx.request.body,
      data: {
        ...data,
        user: user.id,
      },
    };

    return super.create(ctx);
  },
}));
