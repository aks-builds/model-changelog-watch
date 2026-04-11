export function compareSnapshots(oldSnap, newSnap, opts = {}) {
  const ignore = new Set(opts.ignoreFields || []);
  const changes = [];
  const oldModels = oldSnap.models || {};
  const newModels = newSnap.models || {};
  const keys = new Set([...Object.keys(oldModels), ...Object.keys(newModels)]);
  for (const key of [...keys].sort()) {
    const inOld = key in oldModels, inNew = key in newModels;
    if (inOld && !inNew) { changes.push({ type: 'removed', model: key, severity: 'breaking' }); continue; }
    if (!inOld && inNew) { changes.push({ type: 'added', model: key, severity: 'info' }); continue; }
    const o = oldModels[key], n = newModels[key];
    const fields = new Set([...Object.keys(o), ...Object.keys(n)]);
    for (const field of [...fields].sort()) {
      if (ignore.has(field)) continue;
      const ov = o[field], nv = n[field];
      if (field === 'modalities' || field === 'supported_features') {
        const a = ov || [], b = nv || [];
        const sortedA = [...a].sort(), sortedB = [...b].sort();
        if (JSON.stringify(sortedA) !== JSON.stringify(sortedB)) {
          const added = b.filter((x) => !a.includes(x));
          const removed = a.filter((x) => !b.includes(x));
          changes.push({ type: 'modified', model: key, field, from: a, to: b, added, removed, severity: removed.length ? 'breaking' : 'info' });
        }
      } else if (field === 'rate_limits') {
        const a = ov || {}, b = nv || {};
        const subkeys = new Set([...Object.keys(a), ...Object.keys(b)]);
        for (const sub of [...subkeys].sort()) {
          const av = a[sub], bv = b[sub];
          if (av !== bv) {
            const bothNumeric = typeof av === 'number' && typeof bv === 'number';
            changes.push({
              type: 'modified',
              model: key,
              field: `rate_limits.${sub}`,
              from: av,
              to: bv,
              delta: bothNumeric ? bv - av : null,
              severity: bothNumeric && bv < av ? 'breaking' : 'info',
            });
          }
        }
      } else if (typeof ov === 'number' && typeof nv === 'number') {
        const bothNaN = Number.isNaN(ov) && Number.isNaN(nv);
        if (!bothNaN && ov !== nv) {
          changes.push({ type: 'modified', model: key, field, from: ov, to: nv, delta: nv - ov, severity: nv < ov ? 'breaking' : 'info' });
        }
      } else if (JSON.stringify(ov) !== JSON.stringify(nv)) {
        changes.push({ type: 'modified', model: key, field, from: ov, to: nv, severity: 'info' });
      }
    }
  }
  return changes;
}

export function summarize(changes) {
  return changes.reduce((acc, c) => {
    acc[c.type] = (acc[c.type] || 0) + 1;
    return acc;
  }, { added: 0, removed: 0, modified: 0 });
}
