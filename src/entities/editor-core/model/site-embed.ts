import {
  extractVideoEmbedReference,
  type YoutubeVideoEmbedReference,
} from '@/entities/editor-core/model/video-embed';

export type SiteEmbedProvider = 'behance' | 'codepen' | 'figma';

export const FIGMA_EMBED_TYPES = ['board', 'deck', 'design', 'proto', 'slides'] as const;

export type FigmaEmbedType = (typeof FIGMA_EMBED_TYPES)[number];

export type CodepenEmbedReference = {
  id: string;
  provider: 'codepen';
  user: string;
};

export type FigmaEmbedReference = {
  id: string;
  /** Frame to focus, in the dash form used by Figma URLs (`12-34`). */
  node?: string;
  provider: 'figma';
  type: FigmaEmbedType;
};

export type BehanceEmbedReference = {
  id: string;
  provider: 'behance';
};

export type SiteEmbedReference =
  | BehanceEmbedReference
  | CodepenEmbedReference
  | FigmaEmbedReference;

/**
 * What a pasted URL resolves to. YouTube stays on the `<Video>` syntax so existing
 * posts and docs keep one form, but the embed modal accepts its URLs too.
 */
export type EmbedUrlReference = SiteEmbedReference | YoutubeVideoEmbedReference;

export type SiteEmbedFrame = {
  /** CSS aspect ratio (`16 / 9`) or a fixed pixel height. */
  aspectRatio?: string;
  height?: number;
  originalUrl: string;
  src: string;
  title: string;
};

export const DEFAULT_FIGMA_EMBED_HOST = 'chaeditor';

// Every value ends up inside an iframe URL on a fixed domain, so each one is limited
// to characters that cannot break out of its path segment or query value.
const CODEPEN_USER_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
// Classic pens use short ids (`gOdEZqB`); pens from the 2.0 editor use UUIDs.
const CODEPEN_ID_PATTERN = /^[A-Za-z0-9-]{1,64}$/;
const FIGMA_KEY_PATTERN = /^[A-Za-z0-9]{10,128}$/;
const FIGMA_NODE_PATTERN = /^\d+-\d+$/;
const FIGMA_EMBED_HOST_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const BEHANCE_ID_PATTERN = /^\d{1,20}$/;

const CODEPEN_PEN_VIEWS = new Set(['debug', 'details', 'embed', 'full', 'pen']);

const isFigmaEmbedType = (value: string): value is FigmaEmbedType =>
  (FIGMA_EMBED_TYPES as readonly string[]).includes(value);

const isHost = (hostname: string, domain: string) =>
  hostname === domain || hostname.endsWith(`.${domain}`);

const getPathSegments = (pathname: string) => pathname.split('/').filter(Boolean);

/**
 * Converts a Figma node id to the dash form. Figma URLs use `12-34`, while the
 * API and older links use `12:34`.
 */
const normalizeFigmaNode = (value: string | null | undefined) => {
  if (!value) return undefined;

  const node = value.replace(':', '-');

  return FIGMA_NODE_PATTERN.test(node) ? node : undefined;
};

/**
 * Validates raw values (from a URL or from markdown attributes) and returns a
 * reference only when every field is safe to put in an iframe URL.
 *
 * @param values Provider and its raw attribute values.
 * @returns A validated reference or null.
 */
export const normalizeSiteEmbedReference = (values: {
  id?: string | null;
  node?: string | null;
  provider?: string | null;
  type?: string | null;
  user?: string | null;
}): SiteEmbedReference | null => {
  const { id, node, provider, type, user } = values;

  if (!id) return null;

  if (provider === 'codepen') {
    if (!user || !CODEPEN_USER_PATTERN.test(user) || !CODEPEN_ID_PATTERN.test(id)) return null;

    return { id, provider, user };
  }

  if (provider === 'figma') {
    if (!type || !isFigmaEmbedType(type) || !FIGMA_KEY_PATTERN.test(id)) return null;

    const normalizedNode = normalizeFigmaNode(node);

    return normalizedNode ? { id, node: normalizedNode, provider, type } : { id, provider, type };
  }

  if (provider === 'behance') {
    return BEHANCE_ID_PATTERN.test(id) ? { id, provider } : null;
  }

  return null;
};

/**
 * Extracts an embeddable reference from a pasted URL.
 *
 * @param value Raw URL string.
 * @returns A site embed or YouTube reference, or null when the URL is not supported.
 */
export const extractEmbedUrlReference = (value: string): EmbedUrlReference | null => {
  const youtubeReference = extractVideoEmbedReference(value);

  if (youtubeReference?.provider === 'youtube') return youtubeReference;

  let url: URL;

  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const segments = getPathSegments(url.pathname);

  // codepen.io/{user}/pen/{id}, the full, details, debug, embed, and embed/preview
  // views, and the 2.0 editor's codepen.io/editor/{user}/pen/{id}. Team pens
  // (`team/{name}`) need a different embed path and are not supported.
  if (isHost(url.hostname, 'codepen.io')) {
    const [user, view, ...rest] = segments[0] === 'editor' ? segments.slice(1) : segments;

    if (user === 'team') return null;

    if (!view || !CODEPEN_PEN_VIEWS.has(view)) return null;

    const [id, ...extra] = view === 'embed' && rest[0] === 'preview' ? rest.slice(1) : rest;

    // A trailing segment is a private pen's access token. Posts never store tokens, so
    // the embed would load without it and fail; reject instead of dropping it.
    if (extra.length > 0) return null;

    return normalizeSiteEmbedReference({ id, provider: 'codepen', user });
  }

  // figma.com/{type}/{key}/{name}?node-id=… and embed.figma.com/{type}/{key}?node-id=…
  // `file` is the pre-2024 name of `design`.
  if (isHost(url.hostname, 'figma.com')) {
    const [rawType, key] = segments;
    const type = rawType === 'file' ? 'design' : rawType;

    return normalizeSiteEmbedReference({
      id: key,
      node: url.searchParams.get('node-id'),
      provider: 'figma',
      type,
    });
  }

  // behance.net/gallery/{id}/{slug} and behance.net/embed/project/{id}
  if (isHost(url.hostname, 'behance.net')) {
    const [first, second, third] = segments;
    const id =
      first === 'gallery' ? second : first === 'embed' && second === 'project' ? third : null;

    return normalizeSiteEmbedReference({ id, provider: 'behance' });
  }

  return null;
};

/**
 * Builds the custom Embed markdown tag. Only ids are stored, never URLs, so a post
 * cannot point the iframe at a domain outside the provider list.
 *
 * @param reference Validated site embed reference.
 * @returns A custom Embed markdown string.
 */
export const createSiteEmbedMarkdown = (reference: SiteEmbedReference) => {
  if (reference.provider === 'codepen') {
    return `<Embed provider="codepen" user="${reference.user}" id="${reference.id}" />`;
  }

  if (reference.provider === 'figma') {
    const node = reference.node ? ` node="${reference.node}"` : '';

    return `<Embed provider="figma" type="${reference.type}" id="${reference.id}"${node} />`;
  }

  return `<Embed provider="behance" id="${reference.id}" />`;
};

/**
 * Resolves the iframe source, original page link, and frame size for a reference.
 * Re-validates so renderer overrides that build references by hand stay safe.
 *
 * @param reference Site embed reference.
 * @param options Figma `embed-host` value. Figma requires it to identify the embedding site.
 * @returns Frame data, or null when the reference is invalid.
 */
export const resolveSiteEmbedFrame = (
  reference: SiteEmbedReference,
  options?: { figmaEmbedHost?: string },
): SiteEmbedFrame | null => {
  const validReference = normalizeSiteEmbedReference(reference);

  if (!validReference) return null;

  if (validReference.provider === 'codepen') {
    const { id, user } = validReference;

    // No default-tab parameter: CodePen marks it as deprecated and the result tab
    // opens without it.
    return {
      height: 400,
      originalUrl: `https://codepen.io/${user}/pen/${id}`,
      src: `https://codepen.io/${user}/embed/${id}`,
      title: 'CodePen embed',
    };
  }

  if (validReference.provider === 'figma') {
    const { id, node, type } = validReference;
    const embedHost =
      options?.figmaEmbedHost && FIGMA_EMBED_HOST_PATTERN.test(options.figmaEmbedHost)
        ? options.figmaEmbedHost
        : DEFAULT_FIGMA_EMBED_HOST;
    const nodeQuery = node ? `node-id=${node}` : '';

    return {
      aspectRatio: '16 / 9',
      originalUrl: `https://www.figma.com/${type}/${id}${nodeQuery ? `?${nodeQuery}` : ''}`,
      src: `https://embed.figma.com/${type}/${id}?embed-host=${embedHost}${nodeQuery ? `&${nodeQuery}` : ''}`,
      title: 'Figma embed',
    };
  }

  // Behance has no documented embed URL; this is the form its "Copy Embed" code uses.
  return {
    aspectRatio: '4 / 3',
    originalUrl: `https://www.behance.net/gallery/${validReference.id}`,
    src: `https://www.behance.net/embed/project/${validReference.id}?ilo0=1`,
    title: 'Behance embed',
  };
};
