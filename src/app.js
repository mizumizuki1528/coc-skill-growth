// CoC Skill Growth Tool - App Logic

(function() {
  'use strict';

  // State
  var allRolls = [];
  var sanLogs = [];
  var growthTargets = [];
  var selectedCharacter = '';
  var enabledTabs = {}; // tab name -> boolean

  // DOM Elements
  var sidebar = document.getElementById('sidebar');
  var sidebarCharacters = document.getElementById('sidebar-characters');
  var fileSection = document.getElementById('file-section');
  var resultSection = document.getElementById('result-section');
  var dropZone = document.getElementById('drop-zone');
  var fileInput = document.getElementById('file-input');
  var resultTitle = document.getElementById('result-title');
  var growthTargetsEl = document.getElementById('growth-targets');
  var growthResultsEl = document.getElementById('growth-results');
  var rollAllBtn = document.getElementById('roll-all-btn');
  var sanInput = document.getElementById('san-input');
  var sanDetected = document.getElementById('san-detected');
  var intermissionBtn = document.getElementById('intermission-btn');
  var intermissionResult = document.getElementById('intermission-result');
  var allRollsList = document.getElementById('all-rolls-list');
  var allRollsSummary = document.getElementById('all-rolls-summary');
  var tabFilterEl = document.getElementById('tab-filter');
  var summaryCardsEl = document.getElementById('summary-cards');
  var themeToggle = document.getElementById('theme-toggle');
  var btnHelp = document.getElementById('btn-help');
  var btnChangelog = document.getElementById('btn-changelog');
  var helpModal = document.getElementById('help-modal');
  var changelogModal = document.getElementById('changelog-modal');
  var helpClose = document.getElementById('help-close');
  var changelogClose = document.getElementById('changelog-close');

  // --- Modals ---

  btnHelp.addEventListener('click', function() {
    document.getElementById('help-body').innerHTML = getHelpContent();
    helpModal.classList.remove('hidden');
  });

  btnChangelog.addEventListener('click', function() {
    document.getElementById('changelog-body').innerHTML = getChangelogContent();
    changelogModal.classList.remove('hidden');
  });

  helpClose.addEventListener('click', function() { helpModal.classList.add('hidden'); });
  changelogClose.addEventListener('click', function() { changelogModal.classList.add('hidden'); });

  helpModal.addEventListener('click', function(e) {
    if (e.target === helpModal) helpModal.classList.add('hidden');
  });
  changelogModal.addEventListener('click', function(e) {
    if (e.target === changelogModal) changelogModal.classList.add('hidden');
  });

  function getHelpContent() {
    return '<h4>\u57FA\u672C\u306E\u6D41\u308C</h4>'
      + '<ol><li>\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u306E\u30ED\u30B0HTML\u3092\u30C9\u30ED\u30C3\u30D7 or \u9078\u629E</li>'
      + '<li>\u5DE6\u30B5\u30A4\u30C9\u30D0\u30FC\u304B\u3089\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u3092\u9078\u629E</li>'
      + '<li>\u6210\u9577\u5BFE\u8C61\u6280\u80FD\u304C\u81EA\u52D5\u691C\u51FA\u3055\u308C\u308B</li>'
      + '<li>\u300C\u5168\u6280\u80FD\u306E\u6210\u9577\u30ED\u30FC\u30EB\u3092\u5B9F\u884C\u300D\u3067\u4E00\u62EC\u30ED\u30FC\u30EB</li>'
      + '<li>\u5E55\u9593\u6210\u9577\u306FSAN\u5024\u306B\u5FDC\u3058\u3066\u63D0\u6848</li></ol>'
      + '<h4>\u6210\u9577\u30ED\u30FC\u30EB\u6761\u4EF6</h4>'
      + '<ul><li>\u6C7A\u5B9A\u7684\u6210\u529F\uFF08\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB\uFF09</li>'
      + '<li>\u81F4\u547D\u7684\u5931\u6557\uFF08\u30D5\u30A1\u30F3\u30D6\u30EB\uFF09</li>'
      + '<li>\u6280\u80FD\u5024\u3061\u3087\u3046\u3069\u3067\u6210\u529F</li>'
      + '<li>\u521D\u671F\u5024\u3067\u6210\u529F</li></ul>'
      + '<p>\u540C\u3058\u6280\u80FD\u306F\u4F55\u5EA6\u8A72\u5F53\u3057\u3066\u3082\u6210\u9577\u30ED\u30FC\u30EB\u306F1\u56DE\u306E\u307F\u3002</p>'
      + '<h4>\u6210\u9577\u30ED\u30FC\u30EB</h4>'
      + '<p>\u6280\u80FD\u30ED\u30FC\u30EB\u306B\u5931\u6557\u3057\u305F\u5834\u5408\u30011d10\u306E\u6280\u80FD\u5024\u6210\u9577\u304C\u3067\u304D\u307E\u3059\u3002</p>'
      + '<h4>\u5E55\u9593\u6210\u9577</h4>'
      + '<ul><li>SAN 50\u4EE5\u4E0A: \u597D\u304D\u306A\u6280\u80FD1\u3064</li>'
      + '<li>SAN 49\u4EE5\u4E0B: \u597D\u304D\u306A\u6280\u80FD2\u3064</li></ul>'
      + '<h4>\u30BF\u30D6\u30D5\u30A3\u30EB\u30BF\u30FC</h4>'
      + '<p>\u8A66\u3057\u632F\u308A\u7528\u306E\u30BF\u30D6\u3092\u9664\u5916\u3067\u304D\u307E\u3059\u3002</p>'
      + '<h4>\u5BFE\u5FDC\u30D5\u30A1\u30A4\u30EB</h4>'
      + '<ul><li>\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u751F\u30ED\u30B0HTML</li>'
      + '<li>\u30ED\u30B0\u6574\u5F62\u30C4\u30FC\u30EB\u3067\u4F5C\u6210\u3057\u305FHTML</li></ul>';
  }

  function getChangelogContent() {
    return '<h4>Ver 1.0 (2026/05/25)</h4>'
      + '<ul><li>\u521D\u56DE\u30EA\u30EA\u30FC\u30B9</li>'
      + '<li>\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u30ED\u30B0\u304B\u3089\u6280\u80FD\u6210\u9577\u5BFE\u8C61\u3092\u81EA\u52D5\u691C\u51FA</li>'
      + '<li>\u6210\u9577\u30ED\u30FC\u30EB\u30B7\u30DF\u30E5\u30EC\u30FC\u30B7\u30E7\u30F3</li>'
      + '<li>\u5E55\u9593\u6210\u9577\u63D0\u6848\uFF08SAN\u5024\u81EA\u52D5\u691C\u51FA\uFF09</li>'
      + '<li>\u30BF\u30D6\u30D5\u30A3\u30EB\u30BF\u30FC\u6A5F\u80FD</li>'
      + '<li>\u30B9\u30C6\u30FC\u30BF\u30B9\u63DB\u7B97\u30FB\u6210\u9577\u4E0D\u53EF\u6280\u80FD\u306E\u81EA\u52D5\u9664\u5916</li>'
      + '<li>\u30E9\u30A4\u30C8/\u30C0\u30FC\u30AF\u30C6\u30FC\u30DE\u5207\u66FF</li>'
      + '<li>\u30ED\u30B0\u6574\u5F62\u30C4\u30FC\u30EB\u306E\u7DE8\u96C6\u6E08\u307FHTML\u306B\u3082\u5BFE\u5FDC</li></ul>';
  }

  // --- Theme Toggle ---

  function initTheme() {
    var saved = localStorage.getItem('coc-growth-theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggle.textContent = '\u2600';
    }
  }
  initTheme();

  themeToggle.addEventListener('click', function() {
    var current = document.documentElement.getAttribute('data-theme');
    if (current === 'dark') {
      document.documentElement.removeAttribute('data-theme');
      themeToggle.textContent = '\u263E';
      localStorage.setItem('coc-growth-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggle.textContent = '\u2600';
      localStorage.setItem('coc-growth-theme', 'dark');
    }
  });

  // --- File Loading ---

  dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', function() {
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    var files = e.dataTransfer.files;
    if (files.length > 0) {
      loadFile(files[0]);
    }
  });

  fileInput.addEventListener('change', function() {
    if (fileInput.files.length > 0) {
      loadFile(fileInput.files[0]);
    }
  });

  dropZone.addEventListener('click', function(e) {
    if (e.target.tagName !== 'INPUT' && !e.target.closest('.file-btn')) {
      fileInput.click();
    }
  });

  function loadFile(file) {
    var reader = new FileReader();
    reader.onload = function(e) {
      var html = e.target.result;
      var parsed = GrowthParser.parseLog(html);
      allRolls = parsed.rolls;
      sanLogs = parsed.sanLogs;

      if (allRolls.length === 0) {
        alert('\u30C0\u30A4\u30B9\u30ED\u30FC\u30EB\u304C\u691C\u51FA\u3055\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\n\u30B3\u30B3\u30D5\u30A9\u30EA\u30A2\u306E\u30ED\u30B0HTML\u30D5\u30A1\u30A4\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002');
        return;
      }

      // Initialize tab filter (all enabled by default)
      var tabs = GrowthParser.getTabs(allRolls);
      enabledTabs = {};
      tabs.forEach(function(t) { enabledTabs[t] = true; });
      renderTabFilter();

      showSidebar();
      // Auto-select first character
      var speakers = GrowthParser.getSpeakers(allRolls);
      if (speakers.length > 0) {
        selectCharacter(speakers[0].name);
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  // --- Tab Filter ---

  function renderTabFilter() {
    var tabs = Object.keys(enabledTabs);
    if (tabs.length <= 1) {
      tabFilterEl.innerHTML = '';
      return;
    }

    var html = '<span class="tab-filter-label">\u30BF\u30D6\u30D5\u30A3\u30EB\u30BF\u30FC\uFF1A</span>';
    tabs.forEach(function(tab) {
      var checked = enabledTabs[tab] ? 'checked' : '';
      var disabledClass = enabledTabs[tab] ? '' : ' disabled';
      html += '<label class="tab-filter-item' + disabledClass + '">';
      html += '<input type="checkbox" ' + checked + ' data-tab="' + escapeHtml(tab) + '">';
      html += escapeHtml(tab);
      html += '</label>';
    });
    tabFilterEl.innerHTML = html;

    // Bind events
    var checkboxes = tabFilterEl.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(function(cb) {
      cb.addEventListener('change', function() {
        var tab = this.getAttribute('data-tab');
        enabledTabs[tab] = this.checked;
        // Update visual
        var label = this.parentElement;
        if (this.checked) {
          label.classList.remove('disabled');
        } else {
          label.classList.add('disabled');
        }
        // Re-render current character
        if (selectedCharacter) {
          selectCharacter(selectedCharacter);
        }
      });
    });
  }

  function getFilteredRolls() {
    return allRolls.filter(function(r) {
      if (!r.tab) return true; // no tab info = include
      return enabledTabs[r.tab] !== false;
    });
  }

  // --- Sidebar ---

  function showSidebar() {
    sidebar.classList.remove('hidden');
    fileSection.classList.add('hidden');
    resultSection.classList.remove('hidden');

    var speakers = GrowthParser.getSpeakers(allRolls);
    speakers.sort(function(a, b) { return a.name.localeCompare(b.name, 'ja'); });
    sidebarCharacters.innerHTML = '';

    speakers.forEach(function(speaker) {
      var item = document.createElement('div');
      item.className = 'sidebar-item';
      item.setAttribute('data-name', speaker.name);
      item.innerHTML = '<div class="char-name">' + escapeHtml(speaker.name) + '</div>' +
        '<div class="char-meta">' + speaker.rollCount + ' \u30ED\u30FC\u30EB</div>';
      item.addEventListener('click', function() {
        selectCharacter(speaker.name);
      });
      sidebarCharacters.appendChild(item);
    });

    // File re-select button
    var fileBtn = document.createElement('button');
    fileBtn.className = 'sidebar-file-btn';
    fileBtn.textContent = '\u30D5\u30A1\u30A4\u30EB\u518D\u9078\u629E';
    fileBtn.addEventListener('click', function() {
      sidebar.classList.add('hidden');
      resultSection.classList.add('hidden');
      fileSection.classList.remove('hidden');
      fileInput.value = '';
    });
    sidebarCharacters.appendChild(fileBtn);
  }

  // --- Character Selection ---

  function selectCharacter(name) {
    selectedCharacter = name;
    var filteredRolls = getFilteredRolls();
    growthTargets = GrowthParser.getGrowthTargets(filteredRolls, name);

    // Update sidebar active state
    var items = sidebarCharacters.querySelectorAll('.sidebar-item');
    items.forEach(function(item) {
      if (item.getAttribute('data-name') === name) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update result section
    growthResultsEl.classList.add('hidden');
    resultTitle.textContent = escapeHtml(name) + ' \u306E\u6210\u9577\u5BFE\u8C61\u6280\u80FD';

    // Detect SAN
    var detectedSan = GrowthParser.detectSanValue(sanLogs, name);
    if (detectedSan !== null) {
      sanInput.value = detectedSan;
      sanDetected.textContent = '\uFF08\u30ED\u30B0\u304B\u3089\u81EA\u52D5\u691C\u51FA\uFF09';
    } else {
      sanDetected.textContent = '';
    }

    renderAllRolls(name);
    renderGrowthTargets();
    renderSummaryCards(name);
  }

  // --- Summary Cards ---

  function renderSummaryCards(characterName) {
    var filteredRolls = getFilteredRolls();
    var charRolls = GrowthParser.getCharacterAllRolls(filteredRolls, characterName);

    var totalRolls = charRolls.length;
    var critCount = 0;
    var fumbleCount = 0;
    var successCount = 0;

    charRolls.forEach(function(r) {
      if (/\u6C7A\u5B9A\u7684\u6210\u529F|\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB/.test(r.resultText)) critCount++;
      if (/\u81F4\u547D\u7684\u5931\u6557|\u30D5\u30A1\u30F3\u30D6\u30EB/.test(r.resultText)) fumbleCount++;
      if (/\u6210\u529F|\u30B9\u30DA\u30B7\u30E3\u30EB|\u6C7A\u5B9A\u7684\u6210\u529F/.test(r.resultText)) successCount++;
    });

    var growthCount = growthTargets.length;

    var html = '';
    html += '<div class="summary-card total"><div class="card-value">' + totalRolls + '</div><div class="card-label">\u30ED\u30FC\u30EB\u6570</div></div>';
    html += '<div class="summary-card critical"><div class="card-value">' + critCount + '</div><div class="card-label">\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB</div></div>';
    html += '<div class="summary-card fumble"><div class="card-value">' + fumbleCount + '</div><div class="card-label">\u30D5\u30A1\u30F3\u30D6\u30EB</div></div>';
    html += '<div class="summary-card growth"><div class="card-value">' + growthCount + '</div><div class="card-label">\u6210\u9577\u5BFE\u8C61</div></div>';

    summaryCardsEl.innerHTML = html;
  }

  // --- All Rolls Log ---

  function renderAllRolls(characterName) {
    var filteredRolls = getFilteredRolls();
    var charRolls = GrowthParser.getCharacterAllRolls(filteredRolls, characterName);

    // Count criticals and fumbles
    var critCount = 0;
    var fumbleCount = 0;
    charRolls.forEach(function(r) {
      if (/\u6C7A\u5B9A\u7684\u6210\u529F|\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB/.test(r.resultText)) critCount++;
      if (/\u81F4\u547D\u7684\u5931\u6557|\u30D5\u30A1\u30F3\u30D6\u30EB/.test(r.resultText)) fumbleCount++;
    });

    var summaryText = '\u5168\u30ED\u30B0\u4E00\u89A7\uFF08' + charRolls.length + '\u4EF6';
    if (critCount > 0 || fumbleCount > 0) {
      summaryText += '\uFF5C\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB ' + critCount + ' / \u30D5\u30A1\u30F3\u30D6\u30EB ' + fumbleCount;
    }
    summaryText += '\uFF09';
    allRollsSummary.textContent = summaryText;

    if (charRolls.length === 0) {
      allRollsList.innerHTML = '<div style="padding:8px;color:var(--text-muted);">\u30ED\u30FC\u30EB\u304C\u3042\u308A\u307E\u305B\u3093</div>';
      return;
    }

    var html = '';
    charRolls.forEach(function(r) {
      var isCritical = /\u6C7A\u5B9A\u7684\u6210\u529F|\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB/.test(r.resultText);
      var isFumble = /\u81F4\u547D\u7684\u5931\u6557|\u30D5\u30A1\u30F3\u30D6\u30EB/.test(r.resultText);
      var isExact = !isCritical && !isFumble && r.rolledValue === r.targetValue && /\u6210\u529F|\u30B9\u30DA\u30B7\u30E3\u30EB/.test(r.resultText);
      var isInitial = !isCritical && !isFumble && !isExact && GrowthParser.isInitialValueSuccess(r);
      var isSuccess = /\u6210\u529F|\u30B9\u30DA\u30B7\u30E3\u30EB|\u6C7A\u5B9A\u7684\u6210\u529F/.test(r.resultText);

      var rowClass = 'roll-log-item';
      if (isCritical) rowClass += ' roll-highlight-critical';
      else if (isFumble) rowClass += ' roll-highlight-fumble';
      else if (isExact) rowClass += ' roll-highlight-exact';
      else if (isInitial) rowClass += ' roll-highlight-initial';

      var resultClass = isSuccess ? 'success' : 'fail';

      html += '<div class="' + rowClass + '">';
      html += '<span class="roll-log-skill">' + escapeHtml(r.skillName) + '</span>';
      html += '<span class="roll-log-value">' + r.targetValue + '</span>';
      html += '<span class="roll-log-rolled">' + r.rolledValue + '</span>';
      html += '<span class="roll-log-result ' + resultClass + '">' + escapeHtml(r.resultText) + '</span>';

      // Badge for special results
      if (isCritical) html += '<span class="badge critical">\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB</span>';
      else if (isFumble) html += '<span class="badge fumble">\u30D5\u30A1\u30F3\u30D6\u30EB</span>';
      else if (isExact) html += '<span class="badge exact">\u3061\u3087\u3046\u3069</span>';
      else if (isInitial) html += '<span class="badge initial">\u521D\u671F\u5024</span>';

      html += '</div>';
    });
    allRollsList.innerHTML = html;
  }

  // --- Growth Targets ---

  function renderGrowthTargets() {
    if (growthTargets.length === 0) {
      growthTargetsEl.innerHTML = '<div class="no-targets">' +
        '<p>\u6210\u9577\u5BFE\u8C61\u306E\u6280\u80FD\u304C\u3042\u308A\u307E\u305B\u3093</p>' +
        '<p class="help-text">\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB\u30FB\u30D5\u30A1\u30F3\u30D6\u30EB\u30FB\u6280\u80FD\u5024\u3061\u3087\u3046\u3069\u6210\u529F\u30FB\u521D\u671F\u5024\u6210\u529F\u304C\u691C\u51FA\u3055\u308C\u307E\u305B\u3093\u3067\u3057\u305F</p>' +
        '</div>';
      rollAllBtn.style.display = 'none';
      return;
    }

    rollAllBtn.style.display = '';

    var html = '<table class="target-table">';
    html += '<thead><tr><th>\u6280\u80FD\u540D</th><th>\u6280\u80FD\u5024</th><th>\u51FA\u76EE</th><th>\u7D50\u679C</th><th>\u7406\u7531</th></tr></thead>';
    html += '<tbody>';

    growthTargets.forEach(function(target) {
      var reasonBadge = getReasonBadge(target.reason);
      html += '<tr>';
      html += '<td class="skill-name">' + escapeHtml(target.skillName) + (target.hits && target.hits.length > 1 ? ' <span class="hit-count">(' + target.hits.length + '\u56DE)</span>' : '') + '</td>';
      html += '<td>' + target.targetValue + '</td>';
      html += '<td>' + target.rolledValue + '</td>';
      html += '<td>' + escapeHtml(target.resultText) + '</td>';
      html += '<td>' + reasonBadge + '</td>';
      html += '</tr>';
      // Show additional hits as sub-rows
      if (target.hits && target.hits.length > 1) {
        for (var i = 1; i < target.hits.length; i++) {
          var hit = target.hits[i];
          html += '<tr class="sub-row">';
          html += '<td></td>';
          html += '<td>' + hit.targetValue + '</td>';
          html += '<td>' + hit.rolledValue + '</td>';
          html += '<td>' + escapeHtml(hit.resultText) + '</td>';
          html += '<td>' + getReasonBadge(hit.reason) + '</td>';
          html += '</tr>';
        }
      }
    });

    html += '</tbody></table>';
    growthTargetsEl.innerHTML = html;
  }

  function getReasonBadge(reason) {
    switch (reason) {
      case 'critical':
        return '<span class="badge critical">\u6C7A\u5B9A\u7684\u6210\u529F</span>';
      case 'fumble':
        return '<span class="badge fumble">\u81F4\u547D\u7684\u5931\u6557</span>';
      case 'exact':
        return '<span class="badge exact">\u3061\u3087\u3046\u3069</span>';
      case 'initial':
        return '<span class="badge initial">\u521D\u671F\u5024</span>';
      default:
        return '';
    }
  }

  // --- Growth Roll ---

  rollAllBtn.addEventListener('click', function() {
    var results = [];
    growthTargets.forEach(function(target) {
      results.push(GrowthParser.rollGrowth(target));
    });
    renderGrowthResults(results);
  });

  function renderGrowthResults(results) {
    growthResultsEl.classList.remove('hidden');
    growthResultsEl.innerHTML = '';

    var html = '<h3>\u6210\u9577\u30ED\u30FC\u30EB\u7D50\u679C</h3>';

    var totalGrowth = 0;
    var grewCount = 0;

    results.forEach(function(r) {
      var cardClass = r.skillFailed ? 'grew' : 'no-grow';
      html += '<div class="result-card ' + cardClass + '">';
      html += '<div class="result-left">';
      html += '<div class="result-skill">' + escapeHtml(r.skillName) + ' <span class="result-skill-value">(\u6280\u80FD\u5024: ' + r.targetValue + ')</span></div>';
      html += '<div class="result-roll-detail">';
      html += '<span class="result-roll-label">\u6280\u80FD\u5024:</span> <span class="result-roll-num">' + r.targetValue + '</span>';
      html += ' <span class="result-vs">/ \u51FA\u76EE: ' + r.skillRoll + '</span>';
      html += ' <span class="result-judge ' + (r.skillFailed ? 'judge-fail' : 'judge-success') + '">';
      html += r.skillFailed ? '\u2192 \u5931\u6557\uFF08\u6210\u9577\u53EF\u80FD\uFF09' : '\u2192 \u6210\u529F\uFF08\u6210\u9577\u306A\u3057\uFF09';
      html += '</span>';
      html += '</div>';
      html += '</div>';
      html += '<div class="result-outcome">';
      if (r.skillFailed) {
        html += '<div class="grew-text">+' + r.growth + '</div>';
        html += '<div class="result-detail">' + r.targetValue + ' \u2192 ' + r.newValue + '</div>';
        totalGrowth += r.growth;
        grewCount++;
      } else {
        html += '<div class="no-grow-text">\u6210\u9577\u306A\u3057</div>';
      }
      html += '</div>';
      html += '</div>';
    });

    html += '<div class="result-summary">';
    html += '<h4>\u307E\u3068\u3081</h4>';
    html += '<p>' + results.length + '\u6280\u80FD\u4E2D ' + grewCount + '\u6280\u80FD\u304C\u6210\u9577\uFF08\u5408\u8A08 +' + totalGrowth + '\uFF09</p>';
    html += '</div>';

    html += '<div class="action-bar">';
    html += '<button class="btn btn-secondary" id="reroll-btn">\u3082\u3046\u4E00\u5EA6\u632F\u308A\u76F4\u3059</button>';
    html += '</div>';

    growthResultsEl.innerHTML = html;

    document.getElementById('reroll-btn').addEventListener('click', function() {
      var newResults = [];
      growthTargets.forEach(function(target) {
        newResults.push(GrowthParser.rollGrowth(target));
      });
      renderGrowthResults(newResults);
    });

    growthResultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // --- Intermission Growth ---

  intermissionBtn.addEventListener('click', function() {
    var sanValue = parseInt(sanInput.value);
    if (isNaN(sanValue) || sanValue < 0 || sanValue > 99) {
      alert('SAN\u5024\u306F0\uFF5E99\u306E\u7BC4\u56F2\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002');
      return;
    }

    var info = GrowthParser.getIntermissionGrowth(sanValue);
    renderIntermission(info);
  });

  function renderIntermission(info) {
    intermissionResult.classList.remove('hidden');

    var html = '<h4>\u5E55\u9593\u6210\u9577\u63D0\u6848</h4>';
    html += '<p>' + info.description + '</p>';

    if (info.slots > 0) {
      html += '<div class="intermission-slots">';
      for (var i = 0; i < info.slots; i++) {
        html += '<div class="slot-row">';
        html += '<label>\u6280\u80FD' + (i + 1) + '\uFF1A</label>';
        html += '<input type="text" class="intermission-skill-name" placeholder="\u6280\u80FD\u540D" data-slot="' + i + '">';
        html += '<input type="number" class="intermission-skill-value" placeholder="\u6280\u80FD\u5024" min="1" max="99" data-slot="' + i + '">';
        html += '</div>';
      }
      html += '<div class="action-bar intermission-roll-btn">';
      html += '<button class="btn btn-success" id="roll-intermission-btn">\u5E55\u9593\u6210\u9577\u30ED\u30FC\u30EB\u3092\u5B9F\u884C</button>';
      html += '</div>';
      html += '<div id="intermission-roll-results"></div>';
      html += '</div>';
    }

    intermissionResult.innerHTML = html;

    if (info.slots > 0) {
      document.getElementById('roll-intermission-btn').addEventListener('click', function() {
        rollIntermission(info.slots);
      });
    }
  }

  function rollIntermission(slots) {
    var resultsEl = document.getElementById('intermission-roll-results');
    var names = document.querySelectorAll('.intermission-skill-name');
    var values = document.querySelectorAll('.intermission-skill-value');

    var html = '';
    for (var i = 0; i < slots; i++) {
      var skillName = names[i].value.trim() || ('\u6280\u80FD' + (i + 1));
      var skillValue = parseInt(values[i].value);

      if (isNaN(skillValue) || skillValue < 1 || skillValue > 99) {
        html += '<div class="result-card no-grow">';
        html += '<div><div class="result-skill">' + escapeHtml(skillName) + '</div>';
        html += '<div class="result-detail">\u6280\u80FD\u5024\u30921\uFF5E99\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044</div></div>';
        html += '</div>';
        continue;
      }

      var result = GrowthParser.rollIntermissionGrowth(skillValue);
      var cardClass = result.skillFailed ? 'grew' : 'no-grow';

      html += '<div class="result-card ' + cardClass + '">';
      html += '<div>';
      html += '<div class="result-skill">' + escapeHtml(skillName) + '</div>';
      html += '<div class="result-detail">';
      html += '\u6280\u80FD\u30ED\u30FC\u30EB: ' + result.skillRoll + ' / ' + skillValue;
      html += result.skillFailed ? ' \u2192 \u5931\u6557\uFF08\u6210\u9577\u53EF\u80FD\uFF09' : ' \u2192 \u6210\u529F\uFF08\u6210\u9577\u306A\u3057\uFF09';
      html += '</div>';
      html += '</div>';
      html += '<div class="result-outcome">';
      if (result.skillFailed) {
        html += '<div class="grew-text">+' + result.growth + '</div>';
        html += '<div class="result-detail">' + skillValue + ' \u2192 ' + result.newValue + '</div>';
      } else {
        html += '<div class="no-grow-text">\u6210\u9577\u306A\u3057</div>';
      }
      html += '</div>';
      html += '</div>';
    }

    resultsEl.innerHTML = html;
  }

  // --- Utility ---

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

})();
