// i18n - Japanese labels applied after DOM load

(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    // Page title
    document.title = 'CoC \u6280\u80FD\u6210\u9577\u30C4\u30FC\u30EB';

    // Header
    var h1 = document.querySelector('.app-header h1');
    if (h1) h1.textContent = 'CoC \u6280\u80FD\u6210\u9577\u30C4\u30FC\u30EB';
    var subtitle = document.querySelector('.subtitle');
    if (subtitle) subtitle.textContent = '\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u30ED\u30B0\u304B\u3089\u6280\u80FD\u6210\u9577\u5BFE\u8C61\u3092\u81EA\u52D5\u691C\u51FA';

    // Sidebar
    var sidebarTitle = document.getElementById('sidebar-title');
    if (sidebarTitle) sidebarTitle.textContent = '\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC';

    // Header buttons
    var btnHelp = document.getElementById('btn-help');
    if (btnHelp) btnHelp.title = '\u4F7F\u3044\u65B9';
    var btnChangelog = document.getElementById('btn-changelog');
    if (btnChangelog) btnChangelog.title = '\u66F4\u65B0\u5C65\u6B74';

    // Modal titles
    var helpTitle = document.getElementById('help-title');
    if (helpTitle) helpTitle.textContent = '\u4F7F\u3044\u65B9';
    var changelogTitle = document.getElementById('changelog-title');
    if (changelogTitle) changelogTitle.textContent = '\u66F4\u65B0\u5C65\u6B74';

    // File section
    var dropText = document.querySelector('.drop-text');
    if (dropText) dropText.textContent = '\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u306E\u30ED\u30B0HTML\u3092\u30C9\u30E9\u30C3\u30B0\uFF06\u30C9\u30ED\u30C3\u30D7';
    var dropSub = document.querySelector('.drop-sub');
    if (dropSub) dropSub.textContent = '\u307E\u305F\u306F';
    var fileBtn = document.querySelector('.file-btn');
    if (fileBtn) {
      var input = fileBtn.querySelector('input');
      fileBtn.textContent = '\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u629E';
      if (input) fileBtn.appendChild(input);
    }
    var dropHint = document.querySelector('.drop-hint');
    if (dropHint) dropHint.textContent = '\u30ED\u30B0\u6574\u5F62\u30C4\u30FC\u30EB\u3067\u4F5C\u6210\u3057\u305FHTML\u3082\u8AAD\u307F\u8FBC\u307F\u53EF\u80FD';

    // Rules box
    var rulesH3 = document.querySelector('.rules-box h3');
    if (rulesH3) rulesH3.textContent = '\u6210\u9577\u30ED\u30FC\u30EB\u6761\u4EF6';
    var rulesLi = document.querySelectorAll('.rules-box li');
    if (rulesLi[0]) rulesLi[0].innerHTML = '<span class="badge critical">\u6C7A\u5B9A\u7684\u6210\u529F</span> \u30AF\u30EA\u30C6\u30A3\u30AB\u30EB';
    if (rulesLi[1]) rulesLi[1].innerHTML = '<span class="badge fumble">\u81F4\u547D\u7684\u5931\u6557</span> \u30D5\u30A1\u30F3\u30D6\u30EB';
    if (rulesLi[2]) rulesLi[2].innerHTML = '<span class="badge exact">\u3061\u3087\u3046\u3069</span> \u6280\u80FD\u5024\u3061\u3087\u3046\u3069\u3067\u6210\u529F';
    if (rulesLi[3]) rulesLi[3].innerHTML = '<span class="badge initial">\u521D\u671F\u5024</span> \u521D\u671F\u5024\u3067\u6210\u529F';

    // Roll button
    var rollAllBtn = document.getElementById('roll-all-btn');
    if (rollAllBtn) rollAllBtn.textContent = '\u5168\u6280\u80FD\u306E\u6210\u9577\u30ED\u30FC\u30EB\u3092\u5B9F\u884C';

    // Intermission section
    var interH2 = document.querySelector('.intermission-section h2');
    if (interH2) interH2.textContent = '\u5E55\u9593\u6210\u9577';
    var sanLabel = document.querySelector('.san-input-group label');
    if (sanLabel) sanLabel.textContent = '\u73FE\u5728\u306ESAN\u5024\uFF1A';
    var interBtn = document.getElementById('intermission-btn');
    if (interBtn) interBtn.textContent = '\u5E55\u9593\u6210\u9577\u3092\u63D0\u6848';
  });
})();
