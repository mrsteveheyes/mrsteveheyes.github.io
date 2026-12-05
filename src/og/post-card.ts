// Renders a post's 1200×630 link-preview card: the title on the same
// branded design as the default card (scripts/og-default-card.html).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const WIDTH = 1200;
const HEIGHT = 630;

// Copied from public/assets/css/1.settings.css, because satori can't read CSS variables.
const colours = {
  white: '#ffffff',
  black: '#001f22',
  primary: '#02a9d0',
  secondary: '#e05e6b',
  tertiary: '#50b8a1',
  highlight: '#bdeaf5',
  inkMuted: '#4b6366',
};

// Satori reads TTF, OTF and WOFF but not WOFF2, so use the WOFF files.
const require = createRequire(import.meta.url);
const font = (weight: 400 | 700) => ({
  name: 'Atkinson Hyperlegible',
  weight,
  style: 'normal' as const,
  data: readFileSync(require.resolve(`@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-${weight}-normal.woff`)),
});
const fonts = [font(400), font(700)];

// Embedded so rendering never touches the network. Builds run from the repo root.
const avatar = `data:image/png;base64,${readFileSync(join(process.cwd(), 'public/assets/images/avatar.png')).toString('base64')}`;

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

// Steps down with length so the longest likely titles still fit in four lines.
const titleSize = (title: string) => (title.length <= 30 ? 88 : title.length <= 60 ? 72 : 60);

const NAME_SIZE = 36;

function card(title: string): Node {
  return el('div', { width: WIDTH, height: HEIGHT, display: 'flex', flexDirection: 'column', background: colours.white, color: colours.black, fontFamily: 'Atkinson Hyperlegible' }, [
    // The site's three accent colours, as a strip along the top.
    el('div', { display: 'flex', height: 14 }, [
      el('div', { flex: 1, background: colours.primary }),
      el('div', { flex: 1, background: colours.secondary }),
      el('div', { flex: 1, background: colours.tertiary }),
    ]),
    el('div', { flex: 1, display: 'flex', flexDirection: 'column', padding: '0 96px 64px' }, [
      // The title sits centred in the space above the footer, so short and long titles both look balanced.
      el('div', { flex: 1, display: 'flex', alignItems: 'center' }, [
        el('div', { maxWidth: 960, fontSize: titleSize(title), fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', textWrap: 'balance' }, title),
      ]),
      el('div', { display: 'flex', alignItems: 'center', gap: 32 }, [
        el('img', { width: 96, height: 96, borderRadius: '50%', border: `6px solid ${colours.highlight}` }, undefined, { src: avatar, width: 96, height: 96 }),
        el('div', { display: 'flex', flexDirection: 'column', gap: 10 }, [
          // Same highlighter underline as the name on the site: a band at 88% height, 0.28em tall.
          el('div', {
            fontSize: NAME_SIZE,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '-0.02em',
            backgroundImage: `linear-gradient(${colours.highlight}, ${colours.highlight})`,
            backgroundSize: `100% ${Math.round(NAME_SIZE * 0.28)}px`,
            backgroundPosition: '0 88%',
            backgroundRepeat: 'no-repeat',
          }, 'Steve Heyes'),
          el('div', { fontSize: 26, fontWeight: 700, color: colours.inkMuted }, 'steveheyes.co.uk'),
        ]),
      ]),
    ]),
  ]);
}

export async function renderPostCard(title: string): Promise<Buffer> {
  const svg = await satori(card(title) as never, { width: WIDTH, height: HEIGHT, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
}
