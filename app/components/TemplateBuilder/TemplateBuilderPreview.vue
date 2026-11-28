<template>
  <div class="relative h-full overflow-hidden rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 bg-white">
    <!--
      Two frames: the visible one stays on screen while the other loads the next version,
      so a full reload never shows a blank page
    -->
    <iframe
      v-for="(frame, index) in frames"
      :key="index"
      :ref="(el) => setFrameRef(el, index)"
      :src="frame.src"
      title="Template builder preview"
      sandbox="allow-scripts"
      class="absolute inset-0 w-full h-full border-0 bg-white"
      :class="index === active ? 'opacity-100' : 'opacity-0 pointer-events-none'"
      :aria-hidden="index !== active"
      :tabindex="index === active ? 0 : -1"
    />

    <div
      v-if="!hasShownFrame"
      role="status"
      class="absolute inset-0 flex items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-900"
    >
      <span class="animate-pulse text-sm">{{ $t('template.generating_preview') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Live preview of a generated template.
 *
 * Style-only changes (colours, fonts, sizes...) are sent into the open document,
 * which swaps its <style> in place: no reload, no blank frame, the scroll stays.
 * A new font is loaded before the styles are swapped, so the text never jumps to a fallback font.
 *
 * Anything else (the script, the book data) needs a reload. It happens in the hidden frame,
 * which takes over only once it has rendered, its fonts are ready and its scroll matches.
 *
 * The frames load public/template-frame.html (sandboxed, opaque origin) and get the HTML
 * by postMessage, never through srcdoc: see utils/templateFrame.ts.
 */

const props = defineProps<{
  html: string
}>()

interface PreviewFrame {
  /** Frame host URL, undefined until the first HTML */
  src: string | undefined
  /** Page the host is given once it says it is ready */
  html: string
  /** The page without its styles: equal keys mean a style update is enough */
  key: string
  ready: boolean
}

type BridgeMessage =
  | { source: typeof BRIDGE_ID; type: 'ready' }
  | { source: typeof BRIDGE_ID; type: 'scroll'; y: number }

const BRIDGE_ID = 'template-builder-preview'

/** Split, so the SFC parser does not take it for the end of this block */
const SCRIPT_CLOSE = '</' + 'script>'

/**
 * Runs inside the preview only, it is never part of a saved template.
 * Plain ES5 on purpose: it must work in any browser that opens the preview.
 */
const BRIDGE_SCRIPT = `<script>
(function () {
  var ID = '${BRIDGE_ID}';
  var style = document.querySelector('style');
  var loadedFonts = {};
  var version = 0;

  function send(message) {
    message.source = ID;
    parent.postMessage(message, '*');
  }

  // Fonts live in their own <link> tags for the whole life of the page.
  // An @import inside a swapped <style> would create fresh, not yet loaded copies
  // of the font faces, and the text would flash in a fallback font.
  var IMPORT = /@import url\\('[^']+'\\);?/g;

  function withoutImport(css) {
    return css.replace(IMPORT, '');
  }

  // Resolves to true when the font of this CSS is in a <link> of its own and loaded
  function loadFont(css) {
    var url = (css.match(/@import url\\('([^']+)'\\)/) || [])[1];
    var family = (css.match(/font-family: '([^']+)'/) || [])[1];
    if (!url || !family || !document.fonts) return Promise.resolve(false);
    if (loadedFonts[url]) return Promise.resolve(true);

    return new Promise(function (resolve) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.onload = function () {
        // The real text of the page, so every subset it needs (Cyrillic, Latin...) is loaded,
        // in every style the template imports: 400-700 and italic for the remarks
        var chat = document.getElementById('chat') || document.body;
        var sample = (chat.innerText || '').replace(/\\s+/g, ' ').slice(0, 3000) || 'Aa';
        var name = ' 16px "' + family + '"';
        Promise.all(['400', '500', '600', '700', 'italic 400'].map(function (variant) {
          return document.fonts.load(variant + name, sample);
        })).then(function () {
          loadedFonts[url] = true;
          resolve(true);
        }, function () {
          resolve(false);
        });
      };
      link.onerror = function () {
        resolve(false);
      };
      document.head.appendChild(link);
      setTimeout(function () {
        resolve(false);
      }, 3000);
    });
  }

  function apply(css, linked) {
    style.textContent = linked ? withoutImport(css) : css;
  }

  if (style) {
    var initialCss = style.textContent;
    loadFont(initialCss).then(function (linked) {
      if (version === 0 && linked) apply(initialCss, true);
    });
  }

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || data.source !== ID) return;

    if (data.type === 'css' && style) {
      var current = ++version;
      loadFont(data.css).then(function (linked) {
        // A newer update may have arrived while the font was loading
        if (current === version) apply(data.css, linked);
      });
    }

    if (data.type === 'scroll') {
      window.scrollTo(0, data.y);
    }
  });

  var scrollTimer = null;
  window.addEventListener('scroll', function () {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      send({ type: 'scroll', y: window.scrollY });
    }, 80);
  }, { passive: true });

  var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  var done = false;
  function ready() {
    if (done) return;
    done = true;
    send({ type: 'ready' });
  }
  fontsReady.then(ready, ready);
  setTimeout(ready, 3000);
})();
${SCRIPT_CLOSE}`

const STYLE_BLOCK = /<style>[\s\S]*?<\/style>/

const extractCss = (html: string): string => html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? ''

const withBridge = (html: string): string =>
  html.includes('</body>') ? html.replace('</body>', () => `${BRIDGE_SCRIPT}\n</body>`) : html + BRIDGE_SCRIPT

const frames = reactive<PreviewFrame[]>([
  { src: undefined, html: '', key: '', ready: false },
  { src: undefined, html: '', key: '', ready: false }
])
const active = ref(0)
/** Frame that is loading the next version, null when none */
const pending = ref<number | null>(null)
const hasShownFrame = ref(false)
const frameRefs: (HTMLIFrameElement | null)[] = [null, null]

let scrollY = 0
let frameVersion = 0

const setFrameRef = (el: unknown, index: number): void => {
  frameRefs[index] = el instanceof HTMLIFrameElement ? el : null
}

const post = (index: number, message: Record<string, unknown>): void => {
  frameRefs[index]?.contentWindow?.postMessage({ source: BRIDGE_ID, ...message }, '*')
}

const update = (html: string): void => {
  // Frames are only loaded in the browser, once the message listener can hear them
  if (!html || import.meta.server) return

  const key = html.replace(STYLE_BLOCK, '')
  const css = extractCss(html)
  const current = frames[active.value]

  if (current && current.ready && current.key === key && pending.value === null) {
    post(active.value, { type: 'css', css })
    return
  }

  // A frame already loading this exact page only needs the newest styles once it is ready
  const back = pending.value ?? 1 - active.value
  const target = frames[back]
  if (!target) return
  if (target.key === key && pending.value === back) return

  target.html = withBridge(html)
  target.src = templateFrameSrc(++frameVersion)
  target.key = key
  target.ready = false
  pending.value = back
}

watch(() => props.html, update, { immediate: true })

const onMessage = (event: MessageEvent): void => {
  // The frame host asks for its page
  const hostIndex = frameRefs.findIndex(frame => getTemplateFrameEvent(event, frame) === 'host-ready')
  if (hostIndex >= 0) {
    const frame = frames[hostIndex]
    if (frame?.html) sendHtmlToTemplateFrame(frameRefs[hostIndex], frame.html)
    return
  }

  const data = event.data as BridgeMessage | undefined
  if (!data || data.source !== BRIDGE_ID) return

  const index = frameRefs.findIndex(frame => frame?.contentWindow === event.source)
  if (index < 0) return

  if (data.type === 'scroll') {
    if (index === active.value) scrollY = data.y
    return
  }

  if (data.type === 'ready' && index === pending.value) {
    const frame = frames[index]
    if (!frame) return
    frame.ready = true

    // Styles may have changed while this frame was loading
    post(index, { type: 'css', css: extractCss(props.html) })
    post(index, { type: 'scroll', y: scrollY })

    // One more frame, so the scroll is applied before the swap
    requestAnimationFrame(() => {
      active.value = index
      pending.value = null
      hasShownFrame.value = true
    })
  }
}

onMounted(() => window.addEventListener('message', onMessage))
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>
