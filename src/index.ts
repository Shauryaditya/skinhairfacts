import type { Core } from '@strapi/strapi';

const PUBLIC_API_ACTIONS = [
  'api::doctor.doctor.find',
  'api::doctor.doctor.findOne',
  'api::category.category.find',
  'api::category.category.findOne',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
  'api::post.post.find',
  'api::post.post.findOne',
  'api::comment.comment.find',
  'api::comment.comment.findOne',
  'api::video.video.find',
  'api::video.video.findOne',
  'api::question.question.find',
  'api::question.question.findOne',
  'api::answer.answer.find',
  'api::answer.answer.findOne',
];

const AUTHENTICATED_API_ACTIONS = [
  'api::post.post.find',
  'api::post.post.findOne',
  'api::post.post.create',
  'api::post.post.update',
  'api::comment.comment.find',
  'api::comment.comment.findOne',
  'api::comment.comment.create',
  'api::comment.comment.update',
  'api::reaction.reaction.find',
  'api::reaction.reaction.findOne',
  'api::reaction.reaction.create',
  'api::reaction.reaction.delete',
  'plugin::upload.content-api.upload',
];

async function enableRolePermissions(strapi: Core.Strapi, roleType: string, actions: string[]) {
  const role = await strapi
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: roleType } });

  if (!role) {
    return;
  }

  await Promise.all(
    actions.map(async (action) => {
      const existingPermission = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action, role: role.id } });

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
          role: role.id,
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
    await enableRolePermissions(strapi, 'public', PUBLIC_API_ACTIONS);
    await enableRolePermissions(strapi, 'authenticated', AUTHENTICATED_API_ACTIONS);
  },
};
