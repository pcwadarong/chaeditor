import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { renderToString } from 'react-dom/server';

import { mediaQueryDown } from '@/shared/config/breakpoints';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { MarkdownEditor } from '@/widgets/editor';

import '@testing-library/jest-dom/vitest';

type MatchMediaController = {
  setMatches: (matches: boolean) => void;
};

/**
 * Installs a controllable matchMedia mock for the editor layout tests.
 */
const installMatchMediaMock = (initialMatches: boolean): MatchMediaController => {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation(() => ({
      addEventListener: (_eventName: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.add(listener);
      },
      get matches() {
        return matches;
      },
      media: mediaQueryDown.md,
      removeEventListener: (_eventName: string, listener: (event: MediaQueryListEvent) => void) => {
        listeners.delete(listener);
      },
    })),
  );

  return {
    setMatches: nextMatches => {
      matches = nextMatches;
      listeners.forEach(listener =>
        listener({
          matches: nextMatches,
          media: mediaQueryDown.md,
        } as MediaQueryListEvent),
      );
    },
  };
};

/**
 * Renders the editor with a controlled value state for interaction tests.
 */
const renderHarness = (initialValue = '') => {
  const adapters = {
    uploadFile: vi.fn(async () => ({
      contentType: 'application/pdf',
      fileName: 'resume.pdf',
      fileSize: 2048,
      url: 'https://example.com/resume.pdf',
    })),
  };

  const Harness = () => {
    const [value, setValue] = React.useState(initialValue);

    return (
      <MarkdownEditor adapters={adapters} contentType="article" onChange={setValue} value={value} />
    );
  };

  return {
    adapters,
    ...render(<Harness />),
  };
};

describe('MarkdownEditor', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Under markdown content updates, MarkdownEditor must render the preview from the current textarea value', async () => {
    installMatchMediaMock(false);
    renderHarness();

    fireEvent.change(screen.getByRole('textbox', { name: 'Markdown editor input' }), {
      target: { value: '# Hello world' },
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Hello world' })).toBeInTheDocument();
    });
  });

  it('Under desktop rendering, MarkdownEditor must keep both panes mounted as independent scroll surfaces', async () => {
    installMatchMediaMock(false);
    const { container } = renderHarness('# Preview title');

    await screen.findByRole('heading', { level: 1, name: 'Preview title' });

    const body = container.querySelector('[data-slot="body"]');
    const editorPane = container.querySelector('[data-slot="editor-pane"]');
    const previewPane = container.querySelector('[data-slot="preview-pane"]');

    expect(body).toBeTruthy();
    expect(editorPane).toBeTruthy();
    expect(previewPane).toBeTruthy();
    expect(editorPane?.hasAttribute('hidden')).toBe(false);
    expect(previewPane?.hasAttribute('hidden')).toBe(false);
  });

  it('Under a mobile viewport, MarkdownEditor must switch between the Edit and Preview panes', async () => {
    installMatchMediaMock(true);
    renderHarness('# Preview title');

    expect(screen.getByRole('textbox', { name: 'Markdown editor input' })).toBeVisible();
    expect(screen.getByRole('tab', { name: 'Preview' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Preview title' })).toBeVisible();
    });
  });

  it('Under a pasted URL over selected text, MarkdownEditor must convert the selection into markdown link syntax', async () => {
    installMatchMediaMock(false);
    renderHarness('OpenAI');

    const textarea = screen.getByRole('textbox', {
      name: 'Markdown editor input',
    }) as HTMLTextAreaElement;
    textarea.focus();
    textarea.setSelectionRange(0, textarea.value.length);

    fireEvent.paste(textarea, {
      clipboardData: {
        getData: () => 'https://openai.com',
      },
    });

    await waitFor(() => {
      expect(textarea.value).toBe('[OpenAI](https://openai.com/)');
    });
  });

  it('Under an empty value and a custom preview message, MarkdownEditor must render the provided empty preview text', async () => {
    installMatchMediaMock(true);

    render(
      <MarkdownEditor
        contentType="article"
        onChange={() => {}}
        previewEmptyText="Preview is empty."
        value=""
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));

    await waitFor(() => {
      expect(screen.getByText('Preview is empty.')).toBeVisible();
    });
  });

  it('Under a host toolbar UI registry, MarkdownEditor must pass the custom toolbar labels to nested triggers', () => {
    installMatchMediaMock(false);

    render(
      <MarkdownEditor
        contentType="article"
        onChange={() => {}}
        uiRegistry={{
          labels: {
            linkEmbedPopover: {
              triggerAriaLabel: 'Add product link',
              triggerTooltip: 'Add product link',
            },
          },
        }}
        value=""
      />,
    );

    expect(screen.getByRole('button', { name: 'Add product link' })).toBeInTheDocument();
  });

  it('Under a custom primitive registry, MarkdownEditor must pass the override to nested toolbar actions', () => {
    installMatchMediaMock(false);

    const HostButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<typeof Button>>(
      (props, ref) => <Button {...props} data-primitive="custom-button" ref={ref} />,
    );
    HostButton.displayName = 'HostButton';

    render(
      <MarkdownEditor
        contentType="article"
        onChange={() => {}}
        primitiveRegistry={{ Button: HostButton }}
        value=""
      />,
    );

    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute(
      'data-primitive',
      'custom-button',
    );
  });

  it('Under server rendering, MarkdownEditor must produce the desktop layout so hydration matches', () => {
    // Even when the media query would match mobile, the server render must start
    // from the desktop layout (no tablist) so the first client render agrees.
    installMatchMediaMock(true);

    const html = renderToString(
      <MarkdownEditor contentType="article" onChange={() => {}} value="" />,
    );

    expect(html).not.toContain('role="tablist"');
  });

  it('Under a custom primitive registry, MarkdownEditor must apply the Textarea override to the main editor input', () => {
    installMatchMediaMock(false);

    const HostTextarea = React.forwardRef<
      HTMLTextAreaElement,
      React.ComponentProps<typeof Textarea>
    >((props, ref) => <Textarea {...props} data-primitive="custom-textarea" ref={ref} />);
    HostTextarea.displayName = 'HostTextarea';

    render(
      <MarkdownEditor
        contentType="article"
        onChange={() => {}}
        primitiveRegistry={{ Textarea: HostTextarea }}
        value=""
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Markdown editor input' })).toHaveAttribute(
      'data-primitive',
      'custom-textarea',
    );
  });

  it('Under the edit view mode, MarkdownEditor must show only the write pane and skip rendering the preview', () => {
    installMatchMediaMock(false);

    const { container } = render(
      <MarkdownEditor contentType="article" onChange={() => {}} value="# Title" viewMode="edit" />,
    );

    expect(screen.getByRole('textbox', { name: 'Markdown editor input' })).toBeVisible();
    expect(screen.getByRole('toolbar')).toBeVisible();
    expect(container.querySelector('[data-slot="preview-pane"]')).not.toBeVisible();
    expect(container.querySelector('[data-slot="preview-pane"]')).toBeEmptyDOMElement();
  });

  it('Under the preview view mode, MarkdownEditor must hide the write pane and the toolbar', async () => {
    installMatchMediaMock(false);

    render(
      <MarkdownEditor
        contentType="article"
        onChange={() => {}}
        value="# Title"
        viewMode="preview"
      />,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Title' })).toBeVisible();
    expect(screen.queryByRole('textbox', { name: 'Markdown editor input' })).toBeNull();
    expect(screen.queryByRole('toolbar')).toBeNull();
  });

  it('Under a mobile viewport with a host-selected pane, MarkdownEditor must follow the host and omit its own tabs', () => {
    installMatchMediaMock(true);

    render(<MarkdownEditor contentType="article" onChange={() => {}} value="" viewMode="edit" />);

    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Markdown editor input' })).toBeVisible();
  });

  it('Under a view mode change, MarkdownEditor must keep the same textarea so the caret and undo history survive', () => {
    installMatchMediaMock(false);
    const props = { contentType: 'article', onChange: () => {}, value: 'draft' } as const;
    const { container, rerender } = render(<MarkdownEditor {...props} viewMode="split" />);
    const textarea = container.querySelector('textarea');

    rerender(<MarkdownEditor {...props} viewMode="preview" />);
    rerender(<MarkdownEditor {...props} viewMode="edit" />);

    expect(container.querySelector('textarea')).toBe(textarea);
  });

  it('Under an editor header, MarkdownEditor must place it inside the write pane before the textarea', () => {
    installMatchMediaMock(false);

    render(
      <MarkdownEditor
        contentType="article"
        editorHeader={<input aria-label="Title" />}
        layout="fill"
        onChange={() => {}}
        value=""
      />,
    );

    const title = screen.getByRole('textbox', { name: 'Title' });
    const input = screen.getByRole('textbox', { name: 'Markdown editor input' });

    expect(screen.getByRole('region', { name: 'Editor input' })).toContainElement(title);
    expect(title.compareDocumentPosition(input)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it.each([
    ['object', () => React.createRef<HTMLTextAreaElement>()],
    ['callback', () => vi.fn()],
  ])(
    'Under a host %s textarea ref, MarkdownEditor must expose the textarea while the toolbar keeps working',
    (_kind, createRef) => {
      installMatchMediaMock(false);
      const hostRef = createRef();
      const onChange = vi.fn();

      render(
        <MarkdownEditor contentType="article" onChange={onChange} textareaRef={hostRef} value="" />,
      );
      const textarea = screen.getByRole('textbox', { name: 'Markdown editor input' });

      if (typeof hostRef === 'function') expect(hostRef).toHaveBeenCalledWith(textarea);
      else expect(hostRef.current).toBe(textarea);

      fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
      expect(onChange).toHaveBeenCalledWith('**Bold**');
    },
  );

  it('Under a host textarea ref that returns a cleanup, MarkdownEditor must run it on unmount and never pass null', () => {
    installMatchMediaMock(false);
    const cleanup = vi.fn();
    const hostRef = vi.fn((_node: HTMLTextAreaElement | null) => cleanup);
    const props = { contentType: 'article', onChange: () => {}, textareaRef: hostRef } as const;
    const { unmount } = render(<MarkdownEditor {...props} value="" />);
    const textarea = screen.getByRole('textbox', { name: 'Markdown editor input' });

    unmount();

    expect(hostRef.mock.calls).toEqual([[textarea]]);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('Under a value change, MarkdownEditor must keep a stable host textarea ref attached', () => {
    installMatchMediaMock(false);
    const hostRef = vi.fn();
    const props = { contentType: 'article', onChange: () => {}, textareaRef: hostRef } as const;
    const { rerender } = render(<MarkdownEditor {...props} value="" />);

    rerender(<MarkdownEditor {...props} value="next" />);

    expect(hostRef).toHaveBeenCalledTimes(1);
  });

  it('Under unmount, MarkdownEditor must reset an object or plain callback host textarea ref to null', () => {
    installMatchMediaMock(false);
    const objectRef = React.createRef<HTMLTextAreaElement>();
    const callbackRef = vi.fn();
    const props = { contentType: 'article', onChange: () => {}, value: '' } as const;
    const { unmount } = render(
      <>
        <MarkdownEditor {...props} textareaRef={objectRef} />
        <MarkdownEditor {...props} textareaRef={callbackRef} />
      </>,
    );

    unmount();

    expect(objectRef.current).toBeNull();
    expect(callbackRef).toHaveBeenLastCalledWith(null);
  });
});
