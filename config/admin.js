// The site that shows the preview, without a trailing slash
const getSiteUrl = (env) => env('CLIENT_URL', 'https://tallium.com').replace(/\/+$/, '');

module.exports = ({ env }) => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT'),
    },
  },
  flags: {
    nps: env.bool('FLAG_NPS', true),
    promoteEE: env.bool('FLAG_PROMOTE_EE', true),
  },
  preview: {
    enabled: true,
    config: {
      allowedOrigins: [getSiteUrl(env)],
      // Returns the page to open from the Preview button; null hides the button
      async handler(uid, { documentId, status }) {
        if (uid !== 'api::article.article') {
          return null;
        }

        // The slug of the draft can differ from the published one
        const version = status === 'published' ? 'published' : 'draft';
        const article = await strapi.documents(uid).findOne({ documentId, status: version, fields: ['slug'] });

        if (!article?.slug) {
          return null;
        }

        return `${getSiteUrl(env)}/en/blog/${encodeURIComponent(article.slug)}?status=${version}`;
      },
    },
  },
});
