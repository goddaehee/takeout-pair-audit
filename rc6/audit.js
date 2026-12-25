// Works in a local file:// page and in Node. Only relative path strings enter here.
(function expose() {
  'use strict';
  const ext = /\.(?:avif|bmp|dng|gif|heic|heif|jpe?g|m4v|mkv|mov|mp4|avi|png|tiff?|webm|webp|3gp)$/i;
  const extra = '.supplemental-metadata';
  const version = '0.3.0-rc.6';
  // Recognize whole edit markers only. Do not normalize the rest of the name.
  const editMarker = /-(?:edited|modifié|modifie\u0301|bearbeitet|edytowany|editado|ha editado|bewerkt|編集済み)(?=(?: ?\(\d+\))?$)/iu;
  const clipAt = 46; // UTF-16 code units before any moved copy number and .json;
  const kinds = ['ambiguous', 'album', 'missing', 'hint', 'single'];
  const split = path => {
    const n = path.lastIndexOf('/') + 1;
    return [path.slice(0, n), path.slice(n)];
  };
  function add(index, key, value) {
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(value);
  }
  // Reverse-index the *sidecar* spelling, including numbers after a shortened suffix.
  function indexSidecar(path, index) {
    const [folder, file] = split(path);
    const raw = file.slice(0, -5);
    const m = /\([0-9]+\)$/.exec(raw);
    const body = m ? raw.slice(0, -m[0].length) : raw;
    let base = body, rule = 'direct';
    const dot = body.lastIndexOf('.');
    if (dot > 0 && extra.startsWith(body.slice(dot)) && ext.test(body.slice(0, dot))) {
      base = body.slice(0, dot);
      rule = body.slice(dot) === extra ? 'supplemental' : 'short';
    }
    if (!ext.test(base)) return;
    if (!m) {
      add(index, folder + base, { path, rule });
      return;
    }
    const pos = base.lastIndexOf('.');
    for (const space of ['', ' ']) {
      const name = base.slice(0, pos) + space + m[0] + base.slice(pos);
      add(index, folder + name, { path, rule: rule === 'short' ? 'short' : 'numbered' });
    }
  }

  function audit(paths, allPaths) {
    return inspect(paths, new Map(), allPaths);
  }
  function inspect(paths, claims, allPaths) {
    const files = new Set(paths);
    const json = new Set(), media = [], index = new Map();
    for (const path of files) {
      if (/\.json$/i.test(path)) {
        json.add(path);
        indexSidecar(path, index);
      } else if (ext.test(path)) media.push(path);
    }
    const rows = media.sort().map(path => {
      const [folder, name] = split(path);
      const stem = name.slice(0, name.lastIndexOf('.'));
      const suffix = name.slice(stem.length);
      const local = [...(index.get(path) || [])];
      for (const ending of ['.json', extra + '.json']) {
        const bare = folder + stem + ending;
        if (stem && json.has(bare)) local.push({path: bare, rule: 'stem'});
      }
      const originalStem = stem.replace(editMarker, '');
      if (originalStem && originalStem !== stem) {
        const original = folder + originalStem;
        for (const hit of index.get(original + suffix) || []) local.push({path: hit.path, rule: 'edited'});
        const supplemental = original + extra + '.json';
        if (json.has(supplemental)) local.push({path: supplemental, rule: 'edited'});
      }
      // Only a clipped extension or at most one missing base character.
      // Keep the copy number intact. Never cut through a surrogate pair.
      const number = stem.match(/\(\d+\)$/)?.[0] || '';
      const base = stem.slice(0, stem.length - number.length);
      const fullName = base + suffix;
      if (fullName.length > clipAt && Array.from(base.slice(clipAt)).length <= 1) {
        const prefix = fullName.slice(0, clipAt);
        const clipped = folder + prefix + number + '.json';
        if (!/[\uD800-\uDBFF]$/.test(prefix) && json.has(clipped)) {
          local.push({path: clipped, rule: 'clipped'});
        }
      }
      const candidates = [...new Map(local.map(x => [x.path, x])).values()];
      candidates.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
      for (const hit of candidates) add(claims, hit.path, path);

      // Surface the album-name hazard separately. A different folder never supplies a match.
      const nearby = new Set();
      function removeLast(value, part) {
        const i = value.lastIndexOf(part);
        return i < 0 ? value : value.slice(0,i) + value.slice(i + part.length);
      }
      // Simulate path substitutions seen in earlier importers, without opening a path.
      const normalized = removeLast(path, '-edited');
      const beforeExtension = normalized.slice(0, -suffix.length);
      const normalizedStem = split(beforeExtension)[1];
      const allowance = Math.max(1, 51 - (normalizedStem + suffix + '.json').length);
      const full = normalized + '.json';
      const supplemental = normalized + extra.slice(0, allowance) + '.json';
      const bare = folder + normalizedStem + '.json';
      for (const candidate of [full, supplemental, bare]) {
        for (const other of [candidate, removeLast(candidate,'-')]) {
          if (split(other)[0] !== folder && (allPaths || json).has(other)) nearby.add(other);
        }
      }
      return {path, candidates, nearby: [...nearby].sort()};
    });
    const counts = Object.fromEntries(kinds.map(k => [k,0]));
    for (const row of rows) {
      const hits = row.candidates;
      row.shared = hits.some(h => claims.get(h.path).length > 1);
      if (row.shared || hits.length > 1) row.kind = 'ambiguous';
      else if (!hits.length) row.kind = 'missing';
      else if (['stem','short','edited','clipped'].includes(hits[0].rule)) row.kind = 'hint';
      else row.kind = 'single';
      counts[row.kind]++;
      if (row.nearby.length) counts.album++;
    }
    return {version, total: media.length, counts, rows};
  }

  function summary({version, total, counts}) {
    return {version, total, counts: Object.fromEntries(kinds.map(k => [k, counts[k]]))};
  }
  // Destination volumes can collapse spellings that the source preserves.
  // This is an advisory check only. Never feed folded paths to the matcher.
  function spellingRisks(sources) {
    const first = new Map(), groups = new Map();
    for (const path of sources.keys()) {
      const key = path.normalize('NFC').toLowerCase().normalize('NFC');
      if (!first.has(key)) {
        first.set(key, path);
        continue;
      }
      if (!groups.has(key)) groups.set(key, [first.get(key)]);
      groups.get(key).push(path);
    }
    return [...groups.keys()].sort().map(key => {
      const paths = groups.get(key).sort();
      const unicode = paths.some(path => path !== path.normalize('NFC'));
      const baseline = paths[0].normalize('NFC');
      const casing = paths.some(path => path.normalize('NFC') !== baseline);
      return {unicode, casing, variants: paths.map(path => ({path, roots: [...sources.get(path)]}))};
    });
  }

  // Any two different observed lengths prove that at least two copies differ.
  // Missing, invalid or equal lengths never establish that a copy is safe to remove.
  function compareLengths(row, sizes) {
    let first;
    for (const root of row.roots) {
      const value = sizes[root]?.get(row.path);
      if (typeof value !== 'bigint' && !Number.isSafeInteger(value)) continue;
      if (value < 0) continue;
      const current = BigInt(value);
      if (first !== undefined && current !== first) return 'different';
      first = current;
    }
    return 'unknown';
  }

  // Hint only. Never align roots automatically or change the exact-path results.
  function mixedDepth(groups, rootNames) {
    if (!rootNames || groups.length < 2) return false;
    const outer = new Set(), inner = new Set();
    const anchored = new Set(), direct = new Set();
    groups.forEach((paths, i) => {
      const root = rootNames[i];
      if (!root) return;
      const parent = paths.some(name => name.startsWith('Takeout/'));
      for (const name of paths) {
        if (!parent && root !== 'Takeout') {
          direct.add(root + '/' + name.split('/', 1)[0]);
          continue;
        }
        if (parent && !name.startsWith('Takeout/')) continue;
        const path = parent ? name.slice('Takeout/'.length) : name;
        // Match the service and first child without assuming a UI language.
        const [service, child] = path.split('/', 2);
        if (!child) continue;
        (parent ? outer : inner).add(service);
        anchored.add(service + '/' + child);
      }
    });
    for (const service of outer) if (inner.has(service)) return true;
    for (const key of direct) if (anchored.has(key)) return true;
    return false;
  }

  function compareParts(groups, sizes, rootNames) {
    const sources = new Map();
    let files = 0;
    groups.forEach((names, root) => {
      files += names.length;
      for (const path of names) {
        if (!sources.has(path)) sources.set(path, new Set());
        sources.get(path).add(root);
      }
    });
    const repeated = [], across = [];
    for (const [path, roots] of sources) {
      if (roots.size > 1) repeated.push({path, roots: [...roots]});
    }
    repeated.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
    if (sizes) {
      for (const row of repeated) row.sizeStatus = compareLengths(row, sizes);
      // Stable sort preserves the exact-path ordering within each group.
      repeated.sort((a,b) => Number(b.sizeStatus === 'different') - Number(a.sizeStatus === 'different'));
    }
    const risks = spellingRisks(sources);
    // Overlay names only to discover possible pairs. Never pick a copy or a winner.
    // Count claims before filtering so even a same-folder alternative is visible.
    const claims = new Map();
    const rows = inspect(sources.keys(), claims).rows;
    for (const row of rows) {
      const owners = sources.get(row.path);
      if (owners.size !== 1) continue;
      const [from] = owners;
      for (const {path, rule} of row.candidates) {
        const targets = sources.get(path);
        if (targets.size !== 1 || targets.has(from)) continue;
        const [to] = targets;
        const pair = {photo: row.path, from, json: path, to, rule};
        if (row.candidates.length > 1) pair.alternatives = true;
        if (claims.get(path).length > 1) pair.shared = true;
        across.push(pair);
      }
    }
    const result = {version, parts: groups.length, files, repeated, risks, across};
    if (mixedDepth(groups, rootNames)) result.possibleDepthMismatch = true;
    if (sizes) result.sizeCheck = true;
    return result;
  }

  function partsSummary({version, parts, files, repeated, risks, across, sizeCheck, possibleDepthMismatch}) {
    const competing = across.filter(pair => pair.shared || pair.alternatives).length;
    const totals = {version, parts, files, repeated: repeated.length, risks: risks.length, across: across.length, competing};
    if (possibleDepthMismatch) totals.possibleDepthMismatch = true;
    if (sizeCheck) {
      totals.differentSizes = repeated.filter(row => row.sizeStatus === 'different').length;
      totals.unknownSizes = repeated.length - totals.differentSizes;
    }
    return totals;
  }
  const api = {isMedia: path => ext.test(path), audit, summary, compareParts, partsSummary, kinds, version};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.PairAudit = api;
})();
