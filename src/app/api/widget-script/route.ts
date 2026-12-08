import { NextResponse } from 'next/server'

// Served at /widget.js (see the rewrite in next.config.mjs). Businesses add it to their site with
//   <script src="https://YOUR-APP/widget.js" data-business="BUSINESS_ID" async></script>
// It draws a call button and opens the call window (/embed/BUSINESS_ID) in an iframe. Plain ES2015
// with no dependencies, so it runs on any site.
const LOADER = `(function () {
  var script = document.currentScript;
  if (!script || window.__aiVoiceAgentWidget) return;
  var business = script.getAttribute('data-business');
  if (!business) {
    console.warn('AI voice widget: add data-business="YOUR_BUSINESS_ID" to the script tag.');
    return;
  }
  window.__aiVoiceAgentWidget = true;
  var origin = new URL(script.src, location.href).origin;

  function css(element, styles) {
    for (var name in styles) element.style[name] = styles[name];
  }

  function mount(config) {
    var side = config.position === 'bottom-left' ? 'left' : 'right';
    var open = false;
    var frame = null;
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = config.launcherText;
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('data-ai-voice-widget', 'launcher');
    css(button, {
      position: 'fixed', bottom: '20px', zIndex: '2147483000', padding: '12px 18px', border: '0',
      borderRadius: '999px', background: config.color, color: '#ffffff', cursor: 'pointer',
      font: '600 14px/1.2 system-ui, -apple-system, Segoe UI, sans-serif', boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)'
    });
    button.style[side] = '20px';

    button.addEventListener('click', function () {
      open = !open;
      if (!frame) {
        frame = document.createElement('iframe');
        frame.src = origin + '/embed/' + encodeURIComponent(business);
        frame.allow = 'microphone; autoplay';
        frame.title = config.agentName + ' voice assistant';
        frame.setAttribute('data-ai-voice-widget', 'window');
        css(frame, {
          position: 'fixed', bottom: '80px', width: '360px', height: '520px', maxWidth: 'calc(100vw - 40px)',
          maxHeight: 'calc(100vh - 100px)', border: '0', borderRadius: '16px', background: '#0d1518',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)', zIndex: '2147483000'
        });
        frame.style[side] = '20px';
        document.body.appendChild(frame);
      } else {
        // Hiding the window keeps a call in it going.
        frame.style.display = open ? 'block' : 'none';
      }
      button.setAttribute('aria-expanded', String(open));
    });
    document.body.appendChild(button);
  }

  fetch(origin + '/api/widget/config?business=' + encodeURIComponent(business))
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (config) {
      if (!config || !config.active) return;
      if (document.body) mount(config);
      else document.addEventListener('DOMContentLoaded', function () { mount(config); });
    })
    .catch(function () {});
})();
`

export function GET() {
  return new NextResponse(LOADER, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  })
}
