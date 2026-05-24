// CoC Skill Growth Parser
// Parse CCFOLIA log HTML to detect skill growth targets

class GrowthParser {

  /**
   * Parse CCFOLIA raw HTML and extract dice roll info
   * @param {string} html - CCFOLIA log HTML
   * @returns {object} { rolls: Array, sanLogs: Array }
   */
  static parseLog(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var rolls = [];
    var sanLogs = [];

    // Try formatted HTML first (from ccfolia_log_formatter)
    var formatted = GrowthParser.parseFormattedHtml(doc);
    if (formatted.rolls.length > 0 || formatted.sanLogs.length > 0) {
      return formatted;
    }

    // Raw CCFOLIA log
    var paragraphs = doc.querySelectorAll('body > p');

    paragraphs.forEach(function(p) {
      var spans = p.querySelectorAll('span');
      if (spans.length < 3) return;

      var tabRaw = spans[0].textContent.trim();
      var speaker = spans[1].textContent.trim();
      var contentText = spans[2].textContent.trim();

      // Detect SAN change log: [ name ] SAN : XX -> YY
      var sanMatch = contentText.match(/\[\s*(.+?)\s*\]\s*SAN\s*[:\uff1a]\s*(\d+)\s*[\u2192\->]+\s*(\d+)/);
      if (sanMatch) {
        sanLogs.push({
          speaker: sanMatch[1],
          from: parseInt(sanMatch[2]),
          to: parseInt(sanMatch[3])
        });
      }

      // CCB command parse - multiple rolls (X2, X3, etc.)
      // Pattern: X2 CCB<=51 skill #1 (1D100<=51) > 3 > result #2 (1D100<=51) > 23 > result
      var multiMatch = contentText.match(/[xX](\d+)\s*s?CCB<=(\d+(?:\*\d+)?)\s+(.+?)\s+#/);
      if (multiMatch) {
        var skillNameM = multiMatch[3].replace(/[\u3010\u3011]/g, '');
        var tabMatchM = tabRaw.match(/\[(.+?)\]/);
        var tabM = tabMatchM ? tabMatchM[1] : tabRaw;

        // Extract each #N result
        var rollPattern = /#(\d+)\s+\(1D100<=(\d+)\)\s*\uff1e\s*(\d+)\s*\uff1e\s*([^#]+)/g;
        var m;
        while ((m = rollPattern.exec(contentText)) !== null) {
          rolls.push({
            speaker: speaker,
            skillName: skillNameM + ' #' + m[1],
            targetValue: parseInt(m[2]),
            rolledValue: parseInt(m[3]),
            resultText: m[4].trim(),
            tab: tabM,
            raw: contentText
          });
        }
        return;
      }

      // CCB command parse (single roll)
      var ccbMatch = contentText.match(/s?CCB<=(\d+(?:\*\d+)?)\s+(.+?)\s+\(1D100<=(\d+)\)\s*\uff1e\s*(\d+)\s*\uff1e\s*(.+)/);
      if (ccbMatch) {
        var skillName = ccbMatch[2].replace(/[\u3010\u3011]/g, '');
        var targetValue = parseInt(ccbMatch[3]);
        var rolledValue = parseInt(ccbMatch[4]);
        var resultText = ccbMatch[5].trim();

        // Extract tab name from [tabname]
        var tabMatch = tabRaw.match(/\[(.+?)\]/);
        var tab = tabMatch ? tabMatch[1] : tabRaw;

        rolls.push({
          speaker: speaker,
          skillName: skillName,
          targetValue: targetValue,
          rolledValue: rolledValue,
          resultText: resultText,
          tab: tab,
          raw: contentText
        });
        return;
      }

      // 1D100<=XX pattern
      var d100Match = contentText.match(/1D100<=(\d+)\s+(.+?)\s+\(1D100<=(\d+)\)\s*\uff1e\s*(\d+)\s*\uff1e\s*(.+)/);
      if (d100Match) {
        var skillName2 = d100Match[2].replace(/[\u3010\u3011]/g, '');
        var targetValue2 = parseInt(d100Match[3]);
        var rolledValue2 = parseInt(d100Match[4]);
        var resultText2 = d100Match[5].trim();

        var tabMatch2 = tabRaw.match(/\[(.+?)\]/);
        var tab2 = tabMatch2 ? tabMatch2[1] : tabRaw;

        rolls.push({
          speaker: speaker,
          skillName: skillName2,
          targetValue: targetValue2,
          rolledValue: rolledValue2,
          resultText: resultText2,
          tab: tab2,
          raw: contentText
        });
      }
    });

    return { rolls: rolls, sanLogs: sanLogs };
  }

  /**
   * Parse formatted HTML from ccfolia_log_formatter
   * @param {Document} doc - Parsed HTML document
   * @returns {object} { rolls: Array, sanLogs: Array }
   */
  static parseFormattedHtml(doc) {
    var rolls = [];
    var sanLogs = [];

    // Formatted HTML uses .msg-text, .narr-text, .note-text for content
    var textElements = doc.querySelectorAll('.msg-text, .narr-text, .note-text');
    if (textElements.length === 0) return { rolls: rolls, sanLogs: sanLogs };

    // Get all message blocks
    var msgBlocks = doc.querySelectorAll('.msg, .narration, .note');
    msgBlocks.forEach(function(block) {
      var nameEl = block.querySelector('.msg-name, .narr-name, .note-speaker');
      var textEl = block.querySelector('.msg-text, .narr-text, .note-text');
      if (!nameEl || !textEl) return;

      var speaker = nameEl.textContent.trim();
      var contentText = textEl.textContent.trim();

      // Determine tab from parent block class
      var tab = 'main';
      var parent = block.parentElement;
      if (parent) {
        if (parent.classList.contains('chat-block')) {
          tab = 'chat';
        } else if (block.classList.contains('secret-entry') || parent.classList.contains('secret-entry') || block.querySelector('.msg-secret')) {
          tab = 'secret';
        } else if (block.classList.contains('info-note') || parent.classList.contains('info-note')) {
          tab = 'info';
        }
      }
      // Also check block itself
      if (block.closest && block.closest('.chat-block')) {
        tab = 'chat';
      }

      // Detect SAN change log
      var sanMatch = contentText.match(/\[\s*(.+?)\s*\]\s*SAN\s*[:\uff1a]\s*(\d+)\s*[\u2192\->]+\s*(\d+)/);
      if (sanMatch) {
        sanLogs.push({
          speaker: sanMatch[1],
          from: parseInt(sanMatch[2]),
          to: parseInt(sanMatch[3])
        });
      }

      // CCB command parse - multiple rolls (X2, X3, etc.)
      var multiMatchF = contentText.match(/[xX](\d+)\s*s?CCB<=(\d+(?:\*\d+)?)\s+(.+?)\s+#/);
      if (multiMatchF) {
        var skillNameMF = multiMatchF[3].replace(/[\u3010\u3011]/g, '');
        var rollPatternF = /#(\d+)\s+\(1D100<=(\d+)\)\s*[\uff1e>]\s*(\d+)\s*[\uff1e>]\s*([^#]+)/g;
        var mf;
        while ((mf = rollPatternF.exec(contentText)) !== null) {
          rolls.push({
            speaker: speaker,
            skillName: skillNameMF + ' #' + mf[1],
            targetValue: parseInt(mf[2]),
            rolledValue: parseInt(mf[3]),
            resultText: mf[4].trim(),
            tab: tab,
            raw: contentText
          });
        }
        return;
      }

      // CCB command parse (single roll)
      var ccbMatch = contentText.match(/s?CCB<=(\d+(?:\*\d+)?)\s+(.+?)\s+\(1D100<=(\d+)\)\s*[\uff1e>]\s*(\d+)\s*[\uff1e>]\s*(.+)/);
      if (ccbMatch) {
        var skillName = ccbMatch[2].replace(/[\u3010\u3011]/g, '');
        var targetValue = parseInt(ccbMatch[3]);
        var rolledValue = parseInt(ccbMatch[4]);
        var resultText = ccbMatch[5].trim();

        rolls.push({
          speaker: speaker,
          skillName: skillName,
          targetValue: targetValue,
          rolledValue: rolledValue,
          resultText: resultText,
          tab: tab,
          raw: contentText
        });
        return;
      }

      // 1D100<=XX pattern
      var d100Match = contentText.match(/1D100<=(\d+)\s+(.+?)\s+\(1D100<=(\d+)\)\s*[\uff1e>]\s*(\d+)\s*[\uff1e>]\s*(.+)/);
      if (d100Match) {
        var skillName2 = d100Match[2].replace(/[\u3010\u3011]/g, '');
        var targetValue2 = parseInt(d100Match[3]);
        var rolledValue2 = parseInt(d100Match[4]);
        var resultText2 = d100Match[5].trim();

        rolls.push({
          speaker: speaker,
          skillName: skillName2,
          targetValue: targetValue2,
          rolledValue: rolledValue2,
          resultText: resultText2,
          tab: tab,
          raw: contentText
        });
      }
    });

    return { rolls: rolls, sanLogs: sanLogs };
  }

  /**
   * Get speakers list from rolls
   */
  static getSpeakers(rolls) {
    var speakerMap = {};
    rolls.forEach(function(r) {
      if (!speakerMap[r.speaker]) {
        speakerMap[r.speaker] = 0;
      }
      speakerMap[r.speaker]++;
    });

    var speakers = [];
    for (var name in speakerMap) {
      speakers.push({ name: name, rollCount: speakerMap[name] });
    }
    speakers.sort(function(a, b) { return b.rollCount - a.rollCount; });
    return speakers;
  }

  /**
   * Get unique tab names from rolls
   */
  static getTabs(rolls) {
    var tabSet = {};
    rolls.forEach(function(r) {
      if (r.tab) {
        tabSet[r.tab] = true;
      }
    });
    return Object.keys(tabSet);
  }

  /**
   * Detect final SAN value for a character from SAN logs
   * @param {Array} sanLogs - SAN change logs
   * @param {string} characterName - Character name
   * @returns {number|null} Final SAN value or null
   */
  static detectSanValue(sanLogs, characterName) {
    var lastSan = null;
    sanLogs.forEach(function(log) {
      // Match character name (may include HO prefix like "HO3: name")
      if (log.speaker === characterName ||
          log.speaker.indexOf(characterName) !== -1 ||
          characterName.indexOf(log.speaker) !== -1) {
        lastSan = log.to;
      }
    });
    return lastSan;
  }

  /**
   * Check if a skill name is a stat-based roll (CON*2, DEX*5, etc.)
   */
  static isStatRoll(skillName) {
    // Patterns: DEX*5, STR*5, CON*2, POW*5, INT*3, SIZ*5, etc.
    // Also: DEXx5, STRx5 (with multiplication sign variants)
    if (/^(DEX|STR|CON|POW|INT|SIZ|APP|EDU)\s*[\*\u00d7\xd7x]\s*\d+$/i.test(skillName)) return true;
    // Japanese: DEX\u00d75 etc
    if (/[\*\u00d7x]\d+$/.test(skillName) && /^[A-Z]{2,3}/i.test(skillName)) return true;
    return false;
  }

  /**
   * Check if a skill is non-growable
   */
  static isNonGrowableSkill(skillName) {
    var nonGrowable = [
      '\u30A2\u30A4\u30C7\u30A2',     // idea
      '\u77E5\u8B58',                   // knowledge
      '\u5E78\u904B',                   // luck
      '\u30AF\u30C8\u30A5\u30EB\u30D5\u795E\u8A71', // cthulhu mythos
      '\u6BCD\u56FD\u8A9E',             // native language (EDU-based)
      '\u6B63\u6C17\u5EA6\u30ED\u30FC\u30EB' // sanity roll
    ];
    for (var i = 0; i < nonGrowable.length; i++) {
      if (skillName.indexOf(nonGrowable[i]) !== -1) return true;
    }
    // English variants
    if (/^(idea|knowledge|luck|cthulhu\s*mythos|own\s*language|sanity)/i.test(skillName)) return true;
    return false;
  }

  /**
   * Filter rolls: exclude stat rolls and non-growable skills
   */
  static filterGrowableRolls(rolls) {
    return rolls.filter(function(r) {
      if (GrowthParser.isStatRoll(r.skillName)) return false;
      if (GrowthParser.isNonGrowableSkill(r.skillName)) return false;
      return true;
    });
  }

  /**
   * Check growth eligibility
   */
  static checkGrowthEligibility(roll) {
    var result = roll.resultText;
    var reason = null;

    // Critical success
    if (/\u6C7A\u5B9A\u7684\u6210\u529F/.test(result) || /\u30AF\u30EA\u30C6\u30A3\u30AB\u30EB/.test(result)) {
      reason = 'critical';
    }
    // Fumble
    else if (/\u81F4\u547D\u7684\u5931\u6557/.test(result) || /\u30D5\u30A1\u30F3\u30D6\u30EB/.test(result)) {
      reason = 'fumble';
    }
    // Exact skill value success
    else if (roll.rolledValue === roll.targetValue && /\u6210\u529F|\u30B9\u30DA\u30B7\u30E3\u30EB/.test(result)) {
      reason = 'exact';
    }
    // Initial value success
    else if (GrowthParser.isInitialValueSuccess(roll)) {
      reason = 'initial';
    }

    if (reason) {
      return {
        skillName: roll.skillName,
        targetValue: roll.targetValue,
        rolledValue: roll.rolledValue,
        resultText: roll.resultText,
        reason: reason,
        raw: roll.raw
      };
    }
    return null;
  }

  /**
   * Check if this is an initial value success
   */
  static isInitialValueSuccess(roll) {
    if (!/\u6210\u529F|\u30B9\u30DA\u30B7\u30E3\u30EB/.test(roll.resultText)) return false;

    var skillName = roll.skillName;
    var targetValue = roll.targetValue;
    var initialValues = GrowthParser.getInitialValues();

    var initialValue = null;
    for (var key in initialValues) {
      if (skillName.indexOf(key) !== -1 || key.indexOf(skillName) !== -1) {
        initialValue = initialValues[key];
        break;
      }
    }

    if (initialValue !== null && targetValue === initialValue) {
      return true;
    }
    return false;
  }

  /**
   * CoC 6th edition skill initial values table
   */
  static getInitialValues() {
    return {
      '\u30AD\u30C3\u30AF': 25,
      '\u7D44\u307F\u4ED8\u304D': 25,
      '\u3053\u3076\u3057': 50,
      '\u982D\u7A81\u304D': 10,
      '\u6295\u3052': 25,
      '\u30DE\u30FC\u30B7\u30E3\u30EB\u30A2\u30FC\u30C4': 1,
      '\u62F3\u9283': 20,
      '\u30B5\u30D6\u30DE\u30B7\u30F3\u30AC\u30F3': 15,
      '\u30B7\u30E7\u30C3\u30C8\u30AC\u30F3': 30,
      '\u30DE\u30B7\u30F3\u30AC\u30F3': 15,
      '\u30E9\u30A4\u30D5\u30EB': 25,
      '\u5FDC\u6025\u624B\u5F53': 30,
      '\u9375\u958B\u3051': 1,
      '\u96A0\u3059': 15,
      '\u96A0\u308C\u308B': 10,
      '\u805E\u304D\u8033': 25,
      '\u5FCD\u3073\u6B69\u304D': 10,
      '\u5199\u771F\u8853': 10,
      '\u7CBE\u795E\u5206\u6790': 1,
      '\u8FFD\u8DE1': 10,
      '\u767B\u6500': 40,
      '\u56F3\u66F8\u9928': 25,
      '\u76EE\u661F': 25,
      '\u904B\u8EE2': 20,
      '\u6A5F\u68B0\u4FEE\u7406': 20,
      '\u91CD\u6A5F\u68B0\u64CD\u4F5C': 1,
      '\u4E57\u99AC': 5,
      '\u6C34\u6CF3': 25,
      '\u88FD\u4F5C': 5,
      '\u64CD\u7E26': 1,
      '\u8DF3\u8E8D': 25,
      '\u96FB\u6C17\u4FEE\u7406': 10,
      '\u30CA\u30D3\u30B2\u30FC\u30C8': 10,
      '\u5909\u88C5': 1,
      '\u8A00\u3044\u304F\u308B\u3081': 5,
      '\u4FE1\u7528': 15,
      '\u8AAC\u5F97': 15,
      '\u5024\u5207\u308A': 5,
      '\u533B\u5B66': 5,
      '\u30AA\u30AB\u30EB\u30C8': 5,
      '\u5316\u5B66': 1,
      '\u82B8\u8853': 5,
      '\u7D4C\u7406': 10,
      '\u8003\u53E4\u5B66': 1,
      '\u30B3\u30F3\u30D4\u30E5\u30FC\u30BF\u30FC': 1,
      '\u5FC3\u7406\u5B66': 5,
      '\u4EBA\u985E\u5B66': 1,
      '\u751F\u7269\u5B66': 1,
      '\u5730\u8CEA\u5B66': 1,
      '\u96FB\u5B50\u5DE5\u5B66': 1,
      '\u5929\u6587\u5B66': 1,
      '\u535A\u7269\u5B66': 10,
      '\u7269\u7406\u5B66': 1,
      '\u6CD5\u5F8B': 5,
      '\u85AC\u5B66': 1,
      '\u6B74\u53F2': 20,
      '\u56DE\u907F': 0
    };
  }

  /**
   * Get growth targets for a specific character (deduplicated)
   * Excludes stat rolls and non-growable skills
   */
  static getGrowthTargets(rolls, characterName) {
    var characterRolls = rolls.filter(function(r) {
      return r.speaker === characterName;
    });

    // Filter out stat rolls and non-growable skills
    characterRolls = GrowthParser.filterGrowableRolls(characterRolls);

    var targets = {};
    characterRolls.forEach(function(roll) {
      var eligibility = GrowthParser.checkGrowthEligibility(roll);
      if (eligibility) {
        // Remove #N suffix for deduplication
        var key = eligibility.skillName.replace(/\s*#\d+$/, '');
        if (!targets[key]) {
          eligibility.skillName = key; // Use base name for display
          targets[key] = eligibility;
          targets[key].hits = [{
            targetValue: eligibility.targetValue,
            rolledValue: eligibility.rolledValue,
            resultText: eligibility.resultText,
            reason: eligibility.reason
          }];
        } else {
          targets[key].hits.push({
            targetValue: eligibility.targetValue,
            rolledValue: eligibility.rolledValue,
            resultText: eligibility.resultText,
            reason: eligibility.reason
          });
        }
      }
    });

    var result = [];
    for (var key in targets) {
      result.push(targets[key]);
    }
    return result;
  }

  /**
   * Get all rolls for a character (filtered)
   */
  static getCharacterRolls(rolls, characterName) {
    var characterRolls = rolls.filter(function(r) {
      return r.speaker === characterName;
    });
    return GrowthParser.filterGrowableRolls(characterRolls);
  }

  /**
   * Get ALL rolls for a character (including SAN checks etc, only exclude stat rolls)
   */
  static getCharacterAllRolls(rolls, characterName) {
    var characterRolls = rolls.filter(function(r) {
      return r.speaker === characterName;
    });
    // Only exclude stat-based rolls (DEX*5 etc), keep everything else
    return characterRolls.filter(function(r) {
      return !GrowthParser.isStatRoll(r.skillName);
    });
  }

  /**
   * Execute growth roll (simulation)
   */
  static rollGrowth(target) {
    var skillRoll = Math.floor(Math.random() * 100) + 1;
    var skillFailed = skillRoll > target.targetValue;

    var growth = 0;
    if (skillFailed) {
      growth = Math.floor(Math.random() * 10) + 1;
    }

    return {
      skillName: target.skillName,
      targetValue: target.targetValue,
      reason: target.reason,
      skillRoll: skillRoll,
      skillFailed: skillFailed,
      growth: growth,
      newValue: target.targetValue + growth
    };
  }

  /**
   * Get intermission growth info
   */
  static getIntermissionGrowth(sanValue) {
    var slots = 0;
    var description = '';

    if (sanValue >= 50) {
      slots = 1;
      description = 'SAN\u5024\u304C50\u4EE5\u4E0A\uFF08' + sanValue + '\uFF09\u306E\u305F\u3081\u3001\u597D\u304D\u306A\u6280\u80FD1\u3064\u306B\u5BFE\u3057\u3066\u6210\u9577\u30ED\u30FC\u30EB\u304C\u53EF\u80FD\u3067\u3059\u3002';
    } else if (sanValue >= 1) {
      slots = 2;
      description = 'SAN\u5024\u304C50\u672A\u6E80\uFF08' + sanValue + '\uFF09\u306E\u305F\u3081\u3001\u597D\u304D\u306A\u6280\u80FD2\u3064\u306B\u5BFE\u3057\u3066\u6210\u9577\u30ED\u30FC\u30EB\u304C\u53EF\u80FD\u3067\u3059\u3002';
    } else {
      slots = 0;
      description = 'SAN\u5024\u304C0\u306E\u305F\u3081\u3001\u5E55\u9593\u6210\u9577\u306F\u3067\u304D\u307E\u305B\u3093\u3002';
    }

    return {
      sanValue: sanValue,
      slots: slots,
      description: description
    };
  }

  /**
   * Execute intermission growth roll
   */
  static rollIntermissionGrowth(skillValue) {
    var skillRoll = Math.floor(Math.random() * 100) + 1;
    var skillFailed = skillRoll > skillValue;

    var growth = 0;
    if (skillFailed) {
      growth = Math.floor(Math.random() * 10) + 1;
    }

    return {
      skillRoll: skillRoll,
      skillFailed: skillFailed,
      growth: growth,
      newValue: skillValue + growth
    };
  }
}
