export function compareSnapshots(oldSnap, newSnap) {
  const changes = [];
  const oldModels = oldSnap.models || {};
  const newModels = newSnap.models || {};
  const keys = new Set([...Object.keys(oldModels), ...Object.keys(newModels)]);
  for (const key of [...keys].sort()) {
    const inOld = key in oldModels, inNew = key in newModels;
    if (inOld && !inNew) { changes.push({ type: 'removed', model: key }); continue; }
    if (!inOld && inNew) { changes.push({ type: 'added', model: key }); continue; }
    const o = oldModels[key], n = newModels[key];
    const fields = new Set([...Object.keys(o), ...Object.keys(n)]);
    for (const field of [...fields].sort()) {
      const ov = o[field], nv = n[field];
      if (field === 'modalities' || field === 'supported_features') {
        const a = ov || [], b = nv || [];
        const sortedA = [...a].sort(), sortedB = [...b].sort();
        if (JSON.stringify(sortedA) !== JSON.stringify(sortedB)) {
          const added = b.filter((x) => !a.includes(x));
          const removed = a.filter((x) => !b.includes(x));
          changes.push({ type: 'modified', model: key, field, from: a, to: b, added, removed });
        }
      } else if (typeof ov === 'number' && typeof nv === 'number') {
        if (ov !== nv) changes.push({ type: 'modified', model: key, field, from: ov, to: nv, delta: nv - ov });
      } else if (JSON.stringify(ov) !== JSON.stringify(nv)) {
        changes.push({ type: 'modified', model: key, field, from: ov, to: nv });
      }
    }
  }
  return changes;
}
