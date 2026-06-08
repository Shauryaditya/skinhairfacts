/**
 * post controller
 */

import { factories } from '@strapi/strapi';

async function findDoctorProfile(strapi, userId: number) {
  return strapi.db.query('api::doctor.doctor').findOne({
    where: { user: userId, verified: true },
  });
}

export default factories.createCoreController('api::post.post', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('You must be logged in to create a post.');
    }

    const data = ctx.request.body?.data ?? {};
    const doctor = await findDoctorProfile(strapi, user.id);

    ctx.request.body = {
      ...ctx.request.body,
      data: {
        ...data,
        authorUser: user.id,
        authorDoctor: doctor?.id ?? null,
        status: data.status ?? 'pending',
      },
    };

    return super.create(ctx);
  },
}));
