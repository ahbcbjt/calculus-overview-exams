/* =====================================================================
   高等数学 · Obsidian compatibility helpers for Docsify
   - typed callout styling (created by the build script from [!type] markers)
   - foldable callouts ([!note]- ...)
   - per-page document titles
   - light / dark theme toggle with localStorage memory
   ===================================================================== */
(function () {
  'use strict';

  window.$docsify = window.$docsify || {};
  var existing = Array.isArray(window.$docsify.plugins) ? window.$docsify.plugins : [];

  window.$docsify.plugins = existing.concat([
    function (hook) {
      hook.afterEach(function (html) {
        // The build script writes <span class="callout-title" data-callout="note">…</span>
        // into the first line of an Obsidian callout. Give the wrapping blockquote
        // a class so theme.css can colour it.
        return html.replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, function (whole, inner) {
          var type = inner.match(/data-callout=["']([a-z]+)["']/);
          if (type) {
            return '<blockquote class="callout callout-' + type[1] + '">' + inner + '</blockquote>';
          }
          return whole;
        });
      });

      hook.doneEach(function () {
        var blocks = document.querySelectorAll('.markdown-section blockquote.callout');
        for (var i = 0; i < blocks.length; i++) {
          var block = blocks[i];
          var title = block.querySelector('.callout-title');
          if (title && title.getAttribute('data-fold') === 'true' && !block.dataset.foldBound) {
            block.classList.add('collapsed');
            title.addEventListener('click', (function (b) {
              return function () { b.classList.toggle('collapsed'); };
            })(block));
            block.dataset.foldBound = '1';
          }
        }

        var heading = document.querySelector('.markdown-section h1');
        if (heading) {
          document.title = heading.textContent.trim() + ' · 高等数学';
        }
      });
    }
  ]);

  function updateThemeButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.textContent = dark ? '☀️' : '🌙';
    btn.title = dark ? '切换到浅色主题' : '切换到深色主题';
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      updateThemeButton();
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('calc-theme', next); } catch (e) {}
        updateThemeButton();
      });
    }

    updateThemeButton();

    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
        var saved = null;
        try { saved = localStorage.getItem('calc-theme'); } catch (e) {}
        if (!saved) {
          document.documentElement.setAttribute('data-theme', event.matches ? 'dark' : 'light');
          updateThemeButton();
        }
      });
    } catch (e) {}
  });
})();
