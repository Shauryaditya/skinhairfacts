import type { Core } from '@strapi/strapi';

const PUBLIC_API_ACTIONS = [
  'api::doctor.doctor.find',
  'api::doctor.doctor.findOne',
  'api::category.category.find',
  'api::category.category.findOne',
  'api::video.video.find',
  'api::video.video.findOne',
  'api::question.question.find',
  'api::question.question.findOne',
  'api::answer.answer.find',
  'api::answer.answer.findOne',
];

async function enablePublicReadPermissions(strapi: Core.Strapi) {
  const publicRole = await strapi
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    return;
  }

  await Promise.all(
    PUBLIC_API_ACTIONS.map(async (action) => {
      const existingPermission = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action, role: publicRole.id } });

      if (existingPermission) {
        if (!existingPermission.enabled) {
          await strapi.query('plugin::users-permissions.permission').update({
            where: { id: existingPermission.id },
            data: { enabled: true },
          });
        }

        return;
      }

      await strapi.query('plugin::users-permissions.permission').create({
        data: {
          action,
          role: publicRole.id,
          enabled: true,
          policy: '',
        },
      });
    })
  );
}

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await enablePublicReadPermissions(strapi);
  },
};
