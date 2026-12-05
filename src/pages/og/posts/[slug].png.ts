import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { renderPostCard } from '../../../og/post-card';

export async function getStaticPaths() {
  // Same filter as posts/[slug].astro: drafts get a card in `astro dev` only.
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.map((post) => ({ params: { slug: post.id }, props: { title: post.data.title } }));
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderPostCard(props.title);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
