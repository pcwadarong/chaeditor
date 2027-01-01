# chaeditor

[English](./README.md) | 한국어

`chaeditor`는 React 앱에서 조합형 마크다운 에디터를 만들 수 있게 돕는 툴킷입니다.
작성 보조, 리치 임베드, 렌더링을 한 패키지에서 제공하면서도 스타일과 host 연결 방식은 앱 쪽에서 바꿔 끼울 수 있게 설계되어 있습니다.

## 링크

- [npm 패키지](https://www.npmjs.com/package/chaeditor)
- [스토리북(Chromatic)](https://www.chromatic.com/library?appId=69cd38a84da2f3f99e158f5c)

## 가이드

추천 순서는 아래와 같습니다.

- [Next.js에서 chaeditor 붙이기](https://github.com/pcwadarong/chaeditor/wiki/Next.js에서-chaeditor-붙이기)
- [스타일 붙이기](https://github.com/pcwadarong/chaeditor/wiki/스타일-붙이기)
- [기본 UI 컴포넌트 교체하기](https://github.com/pcwadarong/chaeditor/wiki/기본-UI-컴포넌트-교체하기)
- [무엇을 어디서 import하면 되나](https://github.com/pcwadarong/chaeditor/wiki/무엇을-어디서-import하면-되나)
- [릴리즈 전 체크리스트](https://github.com/pcwadarong/chaeditor/wiki/릴리즈-전-체크리스트)
- [내부 구조와 폴더 역할](https://github.com/pcwadarong/chaeditor/wiki/내부-구조와-폴더-역할)

처음 통합하는 단계라면 [Next.js에서 chaeditor 붙이기](https://github.com/pcwadarong/chaeditor/wiki/Next.js에서-chaeditor-붙이기)부터 읽는 편이 가장 빠릅니다.

업로드, 이미지 첨부, 링크 미리보기 카드, route 연결 같은 host 앱 작업이 함께 들어가는 시점부터는 README보다 위 가이드가 더 직접적인 기준이 됩니다.

React를 쓰지만 Next.js 전용 설명이 아직 필요하지 않다면, Storybook의 `Introduction / Host Adapters`를 먼저 보는 쪽이 더 적절합니다.

## 빠르게 시작하기

필요한 경로를 먼저 고르면 바로 시작할 수 있습니다.

### renderer만 필요할 때

```tsx
import 'chaeditor/styles.css';

import { MarkdownRenderer } from 'chaeditor/renderer';

const Example = async () => {
  return <MarkdownRenderer markdown="# Hello chaeditor" />;
};
```

`chaeditor/renderer`는 에디터를 불러오지 않고 에디터 미리보기와 같은 결과를 그려요.

서버가 HTML을 보내고 페이지의 일부만 hydrate한다면, `renderers`로 동작이 있는 부분을 감싸고 브라우저에서는 `chaeditor/renderer-client`의 컴포넌트를 hydrate해요.

```tsx
import { MarkdownRenderer } from 'chaeditor/renderer';
import { MarkdownMermaid } from 'chaeditor/renderer-client';

<MarkdownRenderer
  markdown={markdown}
  renderers={{
    mermaid: props => (
      <div data-island="mermaid" data-props={JSON.stringify(props)}>
        <MarkdownMermaid {...props} />
      </div>
    ),
  }}
/>;
```

동작이 있는 부분은 `image`, `gallery`, `linkPreview`, `mermaid`, `spoiler`예요.

### host adapter 없이 editor부터 붙일 때

```tsx
'use client';

import { useState } from 'react';

import 'chaeditor/styles.css';

import { MarkdownEditor } from 'chaeditor/react';

const Example = () => {
  const [value, setValue] = useState('# Hello chaeditor');

  return <MarkdownEditor contentType="article" onChange={setValue} value={value} />;
};
```

### 업로드와 링크 미리보기까지 같이 붙일 때

```tsx
'use client';

import { useState } from 'react';

import 'chaeditor/styles.css';

import { createDefaultHostAdapters } from 'chaeditor/default-host';
import { MarkdownEditor } from 'chaeditor/react';

const adapters = createDefaultHostAdapters();

const Example = () => {
  const [value, setValue] = useState('');

  return (
    <MarkdownEditor adapters={adapters} contentType="article" onChange={setValue} value={value} />
  );
};
```

여기까지 띄운 뒤에는 [Next.js에서 chaeditor 붙이기](https://github.com/pcwadarong/chaeditor/wiki/Next.js에서-chaeditor-붙이기)를 따라 route 파일과 검증 순서를 맞추면 됩니다.

## 데이터 블록

한 줄에 하나씩 적은 코드 블록을 `chaeditor`가 다이어그램으로 그려요. 지원하지 않는 뷰어에서도 원문 그대로 읽을 수 있어요.

````md
```sequence
actors: 나, 동네 도서관, 옆 동네 도서관
나 -> 동네 도서관: 읽고 싶은 책 신청
! 동네 도서관 -> 옆 동네 도서관: 책 보내 달라고 부탁
옆 동네 도서관 --> 동네 도서관: 책 도착
```
````

| 블록            | 답하는 질문                                            |
| --------------- | ------------------------------------------------------ |
| `sequence`      | 누가 누구에게 무엇을 보내나                            |
| `steps`, `flow` | 어떤 순서로 진행되나                                   |
| `compare`       | 두세 가지 경로가 어떻게 다른가                         |
| `branch`        | 상황에 따라 어떤 결과로 가나                           |
| `bars`          | 어느 쪽이 얼마나 더 큰가 (가로, 세로, 묶은, 누적 막대) |
| `trend`         | 숫자가 어느 방향으로 움직이나 (선 5개까지)             |
| `share`         | 전체에서 얼마를 차지하나 (도넛, 비율 막대)             |
| `stats`         | 가장 먼저 볼 결과 몇 개는 무엇인가                     |
| `svg`           | 모양, 위치, 움직임이 어떻게 생겼나                     |

에디터에서는 툴바의 **Data block** 버튼을 누르면 블록마다 어떤 질문에 답하는지 보이고, 고르면 고쳐 쓸 예시가 들어가요.

블록은 테마 색을 따라요. 다른 색을 쓰려면 블록 맨 위에 `color: green`처럼 적어요. red, orange, yellow, green, blue, purple, gray 중에서 고를 수 있어요. 도넛이나 누적 막대처럼 조각마다 색이 다른 차트는 고정 색을 써요. 적록 색각이상이어도 맞닿은 조각끼리 구분되는 순서로 골랐어요.

### 직접 그린 그림

`svg` 블록은 직접 쓴 `<svg>` 태그 하나를 그림으로 보여 줘요. 색과 글자 크기는 다른 블록과 같아요.

````md
```svg
title: 책상을 창가로 옮기면 낮에 불을 켜지 않아도 돼요
note: 점선은 정오에 햇빛이 닿는 곳이에요
<svg viewBox="0 0 360 120">
  <rect class="box" x="20" y="20" width="320" height="80" />
  <line class="dash sub" x1="170" y1="20" x2="170" y2="100" />
  <path class="arrow" d="M300 60H130" />
  <rect class="box accent" x="60" y="40" width="60" height="40" />
  <text class="accent bold small mid" x="90" y="64">책상</text>
</svg>
```
````

- `title:`과 `note:` 중 하나는 꼭 적어요. 스크린 리더가 그림의 이름으로 읽고, `note:`는 그림 아래에도 나와요.
- **`title:`도 `note:`도 없으면 코드로 보여요.** 그래서 이미 써 둔 `svg` 코드는 그대로예요. 이런 블록은 `validateDataBlocks`가 알려 주니, 일부러 SVG 코드를 보여 줄 때는 언어를 `xml`로 적어요.
- 색과 크기는 `class`에 이름으로 적어요. 도형은 `box`, `line`, `arrow`, `dash`, `thick`, 색은 `accent`와 `sub`, 글자는 `bold`, `small`, `big`, `mid`, `end`예요. 색 이름이 없으면 선과 도형은 진회색, 글자는 본문 색이에요.
- 그림에는 짧은 이름과 숫자만 넣고, 설명은 본문에 써요.
- `fill`과 `stroke`에 색 값을 직접 적는 건 도형에서만 돼요. 어두운 화면에서도 색이 바뀌지 않으니, 벽지처럼 실제 색을 보여 줄 때만 써요.
- `viewBox` 너비는 360으로 적어요. 그래야 휴대폰에서도 글자가 읽혀요. 그림은 `viewBox` 너비보다 커지지 않아요.
- 허용한 태그와 속성만 남아요. 스크립트, 스타일, 이미지, 링크, 애니메이션, 이벤트 속성, 바깥 주소는 지워져요. 전체 목록은 `DATA_BLOCK_SYNTAX_GUIDE`에 있어요.

### AI에게 쓰게 하기

AI에게 쓰게 할 때는 문법 안내를 프롬프트에 넣고, 저장하기 전에 결과를 검사해요.

```ts
import { DATA_BLOCK_SYNTAX_GUIDE, validateDataBlocks } from 'chaeditor/core';

const errors = validateDataBlocks(markdown);
// [{ language: 'steps', line: 12, message: 'expected number 2, found 3' }]
```

## Host Adapter 체크리스트

`chaeditor`는 업로드, 링크 미리보기 데이터, 이미지 렌더링 같은 연결 코드를 패키지 안에 두지 않습니다.
각 앱마다 다를 수 있는 부분은 host 앱이 직접 소유하는 것이 더 유연하기 때문입니다.

실제 React 앱에서 편집 경험을 완성도 있게 제공하려면 보통 아래 adapter들을 함께 검토해야 합니다.

| Adapter                 | 무엇이 가능해지나                                        | 없으면 어떻게 되는가                                                   | 언제 넣는 편인가                                   |
| ----------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------- |
| `uploadImage`           | 에디터 안에서 이미지 파일 업로드                         | 이미지 업로드 UI는 보일 수 있지만, 파일 기반 삽입은 host 구현이 필요함 | 에디터에서 직접 이미지 업로드를 지원하려면 추가    |
| `uploadFile`            | 첨부파일 업로드                                          | 첨부 UI는 보여도 upload 관련 동작은 비활성화되는 편이 맞음             | 첨부파일이 콘텐츠 모델에 있다면 추가               |
| `uploadVideo`           | 비디오 파일 업로드                                       | 비디오 helper는 URL 삽입 중심으로 남을 수 있음                         | 제품이 비디오 업로드를 지원할 때만 추가            |
| `fetchLinkPreviewMeta`  | 링크를 붙였을 때 제목·설명·썸네일이 보이는 미리보기 카드 | 미리보기 카드는 일반 링크로만 렌더링됨                                 | 링크 카드가 중요한 제품이면 추가                   |
| `resolveAttachmentHref` | host 라우팅 규칙에 맞는 첨부 링크                        | markdown 안 href를 그대로 사용함                                       | CDN, signed URL, 앱 라우팅 규칙이 있으면 추가      |
| `renderImage`           | 앱이 이미 쓰고 있는 이미지 컴포넌트로 렌더링             | 패키지 기본 이미지 렌더러를 사용함                                     | `next/image`나 앱 전용 이미지 컴포넌트를 쓰면 권장 |
| `imageViewerLabels`     | 기본 이미지 뷰어 문구 교체                               | 패키지 기본 라벨 사용                                                  | 선택 사항                                          |

대부분의 제품에서는 아래 조합을 우선 구성하면 기본적인 통합 범위를 안정적으로 확보할 수 있습니다.

- `uploadImage`
- `uploadFile`
- `uploadVideo` 또는 URL-only 전략 중 하나
- `fetchLinkPreviewMeta`
- `resolveAttachmentHref`
- 이미지 렌더 일관성이 중요하면 `renderImage`

React 기준 adapter 예시는 아래 정도입니다.

```tsx
import 'chaeditor/styles.css';

import { MarkdownEditor } from 'chaeditor/react';

const adapters = {
  uploadImage: async ({ contentType, file, imageKind }) => {
    return uploadImageToYourApi({ contentType, file, imageKind });
  },
  uploadFile: async ({ contentType, file }) => {
    return uploadFileToYourApi({ contentType, file });
  },
  uploadVideo: async ({ contentType, file, onProgress, signal }) => {
    return uploadVideoToYourApi({ contentType, file, onProgress, signal });
  },
  fetchLinkPreviewMeta: async (url, signal) => {
    return fetchPreviewMetaFromYourApi(url, signal);
  },
  resolveAttachmentHref: ({ href }) => href,
  renderImage: ({ alt, className, fill, sizes, src }) => (
    <img
      alt={alt}
      className={className}
      sizes={sizes}
      src={typeof src === 'string' ? src : src.src}
      style={fill ? { inset: 0, position: 'absolute' } : undefined}
    />
  ),
};
```

adapter 계약과 host/package 역할 분담은 Storybook의 `Introduction / Host Adapters`에서 자세히 볼 수 있습니다.

## 설치

`chaeditor`는 한 번만 설치한 뒤, 필요한 subpath entrypoint를 선택해 import하는 방식으로 사용합니다.
앱 코드에서는 일반적으로 `chaeditor/react`와 `chaeditor/core`를 기본 entrypoint로 사용합니다.
루트 `chaeditor` entrypoint도 유지되고 있지만, React surface와 core 유틸이 함께 노출되는 호환용 경로에 가깝습니다.

```bash
npm install react react-dom chaeditor
pnpm add react react-dom chaeditor
yarn add react react-dom chaeditor
bun add react react-dom chaeditor
```

### CSS 선택 기준

| 경로                        | 이런 경우에 사용                                        | 포함 내용                                           |
| --------------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| `chaeditor/styles.css`      | 가장 안전한 기본값이 필요할 때, 또는 math를 렌더링할 때 | 기본 스타일, Panda 산출물, KaTeX 스타일, KaTeX 폰트 |
| `chaeditor/styles-lite.css` | KaTeX CSS를 앱이 직접 관리할 때, 또는 math를 안 쓸 때   | KaTeX 런타임 스타일이 빠진 기본 스타일              |

권장 기본 선택:

```tsx
import 'chaeditor/styles.css';
```

경량 선택:

```tsx
import 'chaeditor/styles-lite.css';
```

`styles-lite.css`를 쓰면서 math를 렌더링한다면 아래 import가 추가로 필요합니다.

```tsx
import 'chaeditor/styles-lite.css';
import 'katex/dist/katex.min.css';
```

자세한 기준은 [스타일 붙이기](https://github.com/pcwadarong/chaeditor/wiki/스타일-붙이기)에 따로 정리했습니다.

## 패키지 구조

`chaeditor`는 하나의 npm 패키지로 배포됩니다.
subpath는 따로 설치하지 않고, 한 번 설치한 다음 필요한 경로만 골라 import합니다.

| Import 경로                  | 제공 내용                                                               | 사용할 때                                        |
| ---------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------ |
| `chaeditor/react`            | `MarkdownEditor`, `MarkdownToolbar`, `MarkdownRenderer`, React registry | 대부분의 앱 통합                                 |
| `chaeditor/renderer`         | 에디터를 뺀 `MarkdownRenderer`                                          | 발행된 글, 서버 렌더링                           |
| `chaeditor/renderer-client`  | 렌더링된 문서에서 동작이 있는 부분                                      | 서버가 그린 페이지에서 그 부분만 hydrate할 때    |
| `chaeditor/core`             | 순수 유틸, markdown 계약, theme helper                                  | UI 없이 로직만 쓸 때, 서버 안전 유틸이 필요할 때 |
| `chaeditor/default-host`     | 기본 업로드/미리보기 helper                                             | 빠르게 붙이거나 route 관례를 맞추고 싶을 때      |
| `chaeditor/panda-primitives` | 기본 Panda primitive shell                                              | 패키지 기본 shell을 재사용하거나 감쌀 때         |
| `chaeditor/styles.css`       | full CSS bundle                                                         | 가장 안전한 기본 스타일 경로                     |
| `chaeditor/styles-lite.css`  | lighter CSS bundle                                                      | KaTeX 스타일을 host가 관리할 때                  |

import 경로 선택이 헷갈릴 때는 [무엇을 어디서 import하면 되나](https://github.com/pcwadarong/chaeditor/wiki/무엇을-어디서-import하면-되나)에서 볼 수 있습니다.

## 작업별 바로가기

- App Router 기준으로 처음부터 붙이고 싶다면: [Next.js에서 chaeditor 붙이기](https://github.com/pcwadarong/chaeditor/wiki/Next.js에서-chaeditor-붙이기)
- 스타일만 먼저 맞추고 싶다면: [스타일 붙이기](https://github.com/pcwadarong/chaeditor/wiki/스타일-붙이기)
- 패키지 기본 UI 대신 앱 컴포넌트를 연결하고 싶다면: [기본 UI 컴포넌트 교체하기](https://github.com/pcwadarong/chaeditor/wiki/기본-UI-컴포넌트-교체하기)
- Tailwind, Emotion, styled-components, vanilla-extract 예시가 바로 필요하다면: [Host Preset Templates](./recipes/host-presets/README.md)
- React 기준으로 adapter 역할부터 이해하고 싶다면: Storybook의 `Introduction / Host Adapters`

## 테마와 host 커스터마이징

`chaeditor`는 theme 값과 host 연결 로직을 별도로 분리합니다.

- semantic token만 조정하려면 `createChaeditorThemeVars()`
- `Button`, `Input`, `Textarea`, `Popover`, `Modal`, `Tooltip` 같은 기본 shell을 교체하려면 `primitiveRegistry`
- 업로드, href 해석, 이미지 렌더링, 링크 미리보기 데이터를 앱에서 직접 소유하려면 host adapter

가장 작은 theme override 예시는 아래 정도면 충분합니다.

```tsx
import 'chaeditor/styles.css';

import { createChaeditorThemeVars } from 'chaeditor/core';
import { MarkdownEditor } from 'chaeditor/react';

const themeVars = createChaeditorThemeVars({
  primary: '#0f766e',
  primarySubtle: '#ccfbf1',
  surface: '#f8fafc',
  text: '#0f172a',
  sansFont: 'var(--app-font-sans), system-ui, sans-serif',
});

const Example = () => (
  <div style={themeVars}>
    <MarkdownEditor contentType="article" onChange={() => {}} value="" />
  </div>
);
```

Primitive shell 교체 전체 예시는 [기본 UI 컴포넌트 교체하기](https://github.com/pcwadarong/chaeditor/wiki/기본-UI-컴포넌트-교체하기)에 따로 정리했습니다.

## 화면 전체를 쓰는 에디터

글쓰기 전용 페이지라면 `layout="fill"`로 부모의 높이를 모두 쓰고, `viewMode`로 보여줄 칸을 고릅니다.

```tsx
const [viewMode, setViewMode] = useState<MarkdownEditorViewMode>('split');

<main style={{ height: '100dvh' }}>
  <MarkdownEditor
    contentType="article"
    editorHeader={<input aria-label="Title" />}
    layout="fill"
    onChange={setValue}
    value={value}
    viewMode={viewMode}
  />
</main>;
```

| Prop           | 값                         | 기본값  | 하는 일                                                                            |
| -------------- | -------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `layout`       | `card`, `fill`             | `card`  | `fill`은 테두리 없이 부모 높이를 채웁니다. **부모에 정해진 높이가 있어야 합니다.** |
| `viewMode`     | `split`, `edit`, `preview` | `split` | 보여줄 칸을 정합니다. 전환 버튼은 host가 그립니다.                                 |
| `editorHeader` | `ReactNode`                | 없음    | 본문 입력칸 위에 제목 같은 host 입력을 둡니다.                                     |
| `textareaRef`  | `Ref<HTMLTextAreaElement>` | 없음    | 초점이나 스크롤 위치를 host가 다룰 때 씁니다.                                      |

`split`은 좁은 화면에서 내장 탭으로 바뀝니다. `edit`와 `preview`는 내장 탭 없이 고른 칸만 보여줍니다.

## 로컬 개발

```bash
pnpm install
pnpm lint
pnpm check-types
pnpm test
pnpm build
pnpm run verify:package-surface
```

시각적인 변경이나 docs-facing 예시를 같이 확인해야 하면 아래도 자주 사용합니다.

```bash
pnpm storybook
```

## 이슈 제보

새 이슈를 열기 전에 같은 문제가 이미 등록되어 있는지 먼저 확인해 주세요.
버그 제보에는 아래 정보가 있으면 훨씬 빠르게 확인할 수 있습니다.

- 패키지 버전
- 프레임워크 또는 런타임 버전
- 재현 순서
- 에러 메시지나 스크린샷
- 실제 앱에서만 나는지, Storybook에서도 나는지, pack 이후에만 나는지

## 기여하기

기여 가이드는 [CONTRIBUTING.ko.md](./CONTRIBUTING.ko.md)에서 확인할 수 있습니다.
