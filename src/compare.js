export function compareSnapshots(oldSnap, newSnap) {
  const changes = [];
  const oldModels = oldSnap.models || {};
  const newModels = newSnap.models || {};
  const keys = new Set([...Object.keys(oldModels), ...Object.keys(newModels)]);
  for (const key of keys) {
    const inOld = key in oldModels, inNew = key in newModels;
    if (inOld && !inNew) { changes.push({ type: 'removed', model: key }); continue; }
    if (!inOld && inNew) { changes.push({ type: 'added', model: key }); continue; }
    const o = oldModels[key], n = newModels[key];
    for (const field of Object.keys(o)) {
      if (JSON.stringify(o[field]) !== JSON.stringify(n[field])) {
        changes.push({ type: 'modified', model: key, field, from: o[field], to: n[field] });
      }
    }
  }
  return changes;
}
