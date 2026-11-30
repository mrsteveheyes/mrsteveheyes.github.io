import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';

const md = new MarkdownIt({ html: true });

// sanitize-html defaults plus <sup> so the existing `<sup>TM</sup>` style survives.
// Anything new the author uses needs to be added here, or it will appear as bare text in the feed.
const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['sup']),
};

function absolutiseUrls(html, origin) {
  // Rewrite root-relative URLs to absolute. Doesn't touch protocol-relative (//…),
  // fragment-only (#…), or already-absolute (http[s]://…) URLs.
  const base = origin.replace(/\/$/, '');
  return html
    .replace(/(href|src)="\/([^"]*)"/g, (_, attr, path) => `${attr}="${base}/${path}"`)
    .replace(/(href|src)='\/([^']*)'/g, (_, attr, path) => `${attr}='${base}/${path}'`);
}

export async function GET(context) {
  if (!context.site) {
    throw new Error(
      'rss.xml.js: context.site is missing. Set `site` in astro.config.mjs so feed URLs can be absolute.',
    );
  }
  const origin = new URL(context.site).origin;

  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return rss({
    title: 'Steve Heyes',
    description: 'Posts from Steve Heyes — a technical leader based in Birmingham, UK.',
    site: context.site,
    customData: '<language>en-gb</language>',
    items: posts.map((post) => {
      const rendered = md.render(post.body ?? '');
      const sanitised = sanitizeHtml(rendered, sanitizeOptions);
      const content = absolutiseUrls(sanitised, origin);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: `/posts/${post.id}/`,
        content,
      };
    }),
  });
}
