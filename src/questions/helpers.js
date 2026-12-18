// Small helpers used by the question files.

/** Deterministic "random" number from a string, so lies stay consistent. */
export function seeded(text = '') {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/** Pick something from `list` that isn't `exclude`. */
export function otherThan(list, exclude, seed = '') {
  const options = list.filter((item) => String(item).toLowerCase() !== String(exclude ?? '').toLowerCase());
  return options[seeded(seed + exclude) % options.length];
}

/** Shuffle in a stable way (same seed = same order). */
export function stableShuffle(list, seed = '') {
  return [...list]
    .map((item, index) => ({ item, sort: seeded(`${seed}-${index}-${item?.label ?? item}`) }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

/** "Michael" -> "Micheal". Close enough that you'll doubt yourself. */
export function mutateName(name = '') {
  if (name.length < 3) return `${name}${name.slice(-1)}`;
  const chars = name.split('');
  const i = Math.max(1, chars.length - 3);
  if (chars[i] === chars[i + 1]) return `${name}y`;
  [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
  return chars.join('');
}

export function capitalize(text = '') {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function truncate(text = '', length = 60) {
  return text.length > length ? `${text.slice(0, length).trim()}...` : text;
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
