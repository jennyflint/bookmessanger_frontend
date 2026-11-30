/**
 * Template HTML is never put into the app DOM. It is shown in
 * `<iframe sandbox="allow-scripts">` (no `allow-same-origin`) that loads
 * public/template-frame.html and gets the HTML by postMessage; see that file for why
 * this replaces `srcdoc` and for the message protocol.
 */

const TEMPLATE_FRAME_PATH = '/template-frame.html'
const TEMPLATE_FRAME_SOURCE = 'template-frame'

export type TemplateFrameEvent = 'host-ready' | 'rendered'

/** A new URL for every new HTML: each render is a fresh load of the host page */
export const templateFrameSrc = (version: number): string => `${TEMPLATE_FRAME_PATH}?v=${version}`

/** The protocol event when `event` came from `frame`, otherwise null */
export const getTemplateFrameEvent = (
  event: MessageEvent,
  frame: HTMLIFrameElement | null | undefined
): TemplateFrameEvent | null => {
  if (!frame || !frame.contentWindow || event.source !== frame.contentWindow) return null
  const data = event.data as { source?: unknown; type?: unknown } | null
  if (!data || data.source !== TEMPLATE_FRAME_SOURCE) return null
  return data.type === 'host-ready' || data.type === 'rendered' ? data.type : null
}

/** The sandboxed frame has an opaque origin, so the target origin can only be '*' */
export const sendHtmlToTemplateFrame = (frame: HTMLIFrameElement | null | undefined, html: string): void => {
  frame?.contentWindow?.postMessage({ source: TEMPLATE_FRAME_SOURCE, type: 'render', html }, '*')
}

/** JSON that cannot close the <script> it is put into, nor break a JS string */
export const toScriptSafeJson = (value: unknown, space?: number): string =>
  JSON.stringify(value, null, space)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

/**
 * Puts the book data into a template from `GET /template/code/{value}`.
 * Book text and character names come from the user and the LLM: they are escaped
 * for a <script> context, and a function replacer keeps `$&`-like sequences in them literal.
 */
export const fillTemplateData = (code: string, data: unknown): string => {
  const json = toScriptSafeJson(data ?? {}, 2)
  return code.replace(/\{\{\s*json_data\s*\}\}/g, () => json)
}

/**
 * Adds a note after the last line of the book. For previews only: never call it on HTML
 * that is downloaded. Inline styles with `all: initial`, so any template keeps it readable.
 */
export const appendPreviewNote = (html: string, text: string): string => `${html}
<script>
(function () {
  function addNote() {
    var note = document.createElement('div');
    note.setAttribute('role', 'note');
    note.style.cssText = 'all: initial; display: block; box-sizing: border-box; clear: both;' +
      'max-width: 600px; margin: 24px auto; padding: 12px 16px; border-radius: 12px;' +
      'background: #f1f5f9; color: #475569; font: 14px/1.5 system-ui, sans-serif; text-align: center;';
    note.textContent = ${toScriptSafeJson(text)};
    // In a flex or grid body the note would become a column next to the book
    var isBlock = getComputedStyle(document.body).display === 'block';
    (isBlock ? document.body : document.documentElement).appendChild(note);
  }
  // After the template has rendered its lines
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addNote);
  else addNote();
})();
</script>`
