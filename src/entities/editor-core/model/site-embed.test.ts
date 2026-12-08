import {
  createSiteEmbedMarkdown,
  extractEmbedUrlReference,
  normalizeSiteEmbedReference,
  resolveSiteEmbedFrame,
} from '@/entities/editor-core/model/site-embed';

const FIGMA_KEY = 'abcDEF1234567890ghijKL';

describe('site embed helpers', () => {
  it('Under CodePen pen, full, and embed URLs, extractEmbedUrlReference must return the user and pen id', () => {
    const expected = { id: 'gOdEZqB', provider: 'codepen', user: 'chaen-dev' };

    expect(extractEmbedUrlReference('https://codepen.io/chaen-dev/pen/gOdEZqB')).toEqual(expected);
    expect(extractEmbedUrlReference('https://codepen.io/chaen-dev/full/gOdEZqB')).toEqual(expected);
    expect(
      extractEmbedUrlReference('https://codepen.io/chaen-dev/embed/gOdEZqB?default-tab=result'),
    ).toEqual(expected);
  });

  it('Under a CodePen 2.0 editor URL, extractEmbedUrlReference must accept the UUID pen id', () => {
    expect(
      extractEmbedUrlReference(
        'https://codepen.io/editor/trusktr/pen/01a230c6-abd1-73bc-ac1f-af207177b3bb',
      ),
    ).toEqual({ id: '01a230c6-abd1-73bc-ac1f-af207177b3bb', provider: 'codepen', user: 'trusktr' });
    expect(
      extractEmbedUrlReference('https://codepen.io/editor/team/codepen/pen/019f677a-1700'),
    ).toBeNull();
  });

  it('Under a CodePen embed preview URL, extractEmbedUrlReference must use the segment after preview as the id', () => {
    expect(extractEmbedUrlReference('https://codepen.io/chaen-dev/embed/preview/gOdEZqB')).toEqual({
      id: 'gOdEZqB',
      provider: 'codepen',
      user: 'chaen-dev',
    });
  });

  it('Under a private CodePen URL with an access token, extractEmbedUrlReference must reject it', () => {
    expect(
      extractEmbedUrlReference(
        'https://codepen.io/editor/alice/pen/01a230c6-abd1-73bc-ac1f-af207177b3bb/0123abcd',
      ),
    ).toBeNull();
    expect(extractEmbedUrlReference('https://codepen.io/alice/pen/gOdEZqB/0123abcd')).toBeNull();
  });

  it('Under Figma URLs, extractEmbedUrlReference must return the type, key, and dash-form node id', () => {
    expect(
      extractEmbedUrlReference(
        `https://www.figma.com/design/${FIGMA_KEY}/My-File?node-id=12-34&t=x`,
      ),
    ).toEqual({ id: FIGMA_KEY, node: '12-34', provider: 'figma', type: 'design' });
    expect(extractEmbedUrlReference(`https://www.figma.com/proto/${FIGMA_KEY}/Flow`)).toEqual({
      id: FIGMA_KEY,
      provider: 'figma',
      type: 'proto',
    });
    expect(
      extractEmbedUrlReference(`https://www.figma.com/file/${FIGMA_KEY}/Old?node-id=1:2`),
    ).toEqual({ id: FIGMA_KEY, node: '1-2', provider: 'figma', type: 'design' });
    expect(
      extractEmbedUrlReference(`https://embed.figma.com/board/${FIGMA_KEY}?embed-host=other`),
    ).toEqual({ id: FIGMA_KEY, provider: 'figma', type: 'board' });
  });

  it('Under Behance gallery and embed URLs, extractEmbedUrlReference must return the project id', () => {
    expect(
      extractEmbedUrlReference('https://www.behance.net/gallery/123456789/Project-Title'),
    ).toEqual({ id: '123456789', provider: 'behance' });
    expect(extractEmbedUrlReference('https://www.behance.net/embed/project/123456789')).toEqual({
      id: '123456789',
      provider: 'behance',
    });
  });

  it('Under a YouTube URL, extractEmbedUrlReference must return a YouTube video reference', () => {
    expect(extractEmbedUrlReference('https://youtu.be/dQw4w9WgXcQ')).toEqual({
      provider: 'youtube',
      videoId: 'dQw4w9WgXcQ',
    });
  });

  it('Under unsupported or look-alike URLs, extractEmbedUrlReference must return null', () => {
    expect(extractEmbedUrlReference('')).toBeNull();
    expect(extractEmbedUrlReference('not-a-url')).toBeNull();
    expect(extractEmbedUrlReference('https://codepen.io/chaen-dev')).toBeNull();
    expect(extractEmbedUrlReference('https://codepen.io.evil.com/a/pen/b')).toBeNull();
    expect(extractEmbedUrlReference('https://notfigma.com/design/abcdefghijkl/x')).toBeNull();
    expect(extractEmbedUrlReference(`https://www.figma.com/community/${FIGMA_KEY}`)).toBeNull();
    expect(extractEmbedUrlReference('https://www.behance.net/someone')).toBeNull();
    expect(extractEmbedUrlReference('javascript:alert(1)')).toBeNull();
  });

  it('Under values that could escape the iframe URL, normalizeSiteEmbedReference must return null', () => {
    expect(
      normalizeSiteEmbedReference({ id: 'abc/../x', provider: 'codepen', user: 'u' }),
    ).toBeNull();
    expect(normalizeSiteEmbedReference({ id: 'abc', provider: 'codepen', user: 'a"b' })).toBeNull();
    expect(
      normalizeSiteEmbedReference({ id: `${FIGMA_KEY}?x=1`, provider: 'figma', type: 'design' }),
    ).toBeNull();
    expect(
      normalizeSiteEmbedReference({ id: FIGMA_KEY, provider: 'figma', type: 'site' }),
    ).toBeNull();
    expect(normalizeSiteEmbedReference({ id: '12a', provider: 'behance' })).toBeNull();
    expect(normalizeSiteEmbedReference({ id: '1', provider: 'iframe' })).toBeNull();
  });

  it('Under an invalid Figma node, normalizeSiteEmbedReference must keep the file and drop only the node', () => {
    expect(
      normalizeSiteEmbedReference({
        id: FIGMA_KEY,
        node: '1-2&x=y',
        provider: 'figma',
        type: 'design',
      }),
    ).toEqual({ id: FIGMA_KEY, provider: 'figma', type: 'design' });
  });

  it('Under each provider, createSiteEmbedMarkdown must store ids only', () => {
    expect(createSiteEmbedMarkdown({ id: 'gOdEZqB', provider: 'codepen', user: 'chaen-dev' })).toBe(
      '<Embed provider="codepen" user="chaen-dev" id="gOdEZqB" />',
    );
    expect(
      createSiteEmbedMarkdown({ id: FIGMA_KEY, node: '12-34', provider: 'figma', type: 'design' }),
    ).toBe(`<Embed provider="figma" type="design" id="${FIGMA_KEY}" node="12-34" />`);
    expect(createSiteEmbedMarkdown({ id: '123', provider: 'behance' })).toBe(
      '<Embed provider="behance" id="123" />',
    );
  });

  it('Under each provider, resolveSiteEmbedFrame must build the iframe and original URLs', () => {
    expect(
      resolveSiteEmbedFrame({ id: 'gOdEZqB', provider: 'codepen', user: 'chaen-dev' }),
    ).toMatchObject({
      height: 400,
      originalUrl: 'https://codepen.io/chaen-dev/pen/gOdEZqB',
      src: 'https://codepen.io/chaen-dev/embed/gOdEZqB',
    });
    expect(
      resolveSiteEmbedFrame({ id: FIGMA_KEY, node: '12-34', provider: 'figma', type: 'proto' }),
    ).toMatchObject({
      originalUrl: `https://www.figma.com/proto/${FIGMA_KEY}?node-id=12-34`,
      src: `https://embed.figma.com/proto/${FIGMA_KEY}?embed-host=chaeditor&node-id=12-34`,
    });
    expect(resolveSiteEmbedFrame({ id: '123', provider: 'behance' })).toMatchObject({
      originalUrl: 'https://www.behance.net/gallery/123',
      src: 'https://www.behance.net/embed/project/123?ilo0=1',
    });
  });

  it('Under a Figma embed host option, resolveSiteEmbedFrame must use it only when it is a safe token', () => {
    const reference = { id: FIGMA_KEY, provider: 'figma', type: 'design' } as const;

    expect(resolveSiteEmbedFrame(reference, { figmaEmbedHost: 'chaen' })?.src).toBe(
      `https://embed.figma.com/design/${FIGMA_KEY}?embed-host=chaen`,
    );
    expect(resolveSiteEmbedFrame(reference, { figmaEmbedHost: 'a&node-id=1' })?.src).toBe(
      `https://embed.figma.com/design/${FIGMA_KEY}?embed-host=chaeditor`,
    );
  });
});
