const textFields = new Set(['title', 'subtitle', 'label', 'name']);

function collectText(value, characters) {
  if (!value || typeof value !== 'object') return;
  for (const [field, child] of Object.entries(value)) {
    if (textFields.has(field) && typeof child === 'string') {
      for (const character of child) characters.add(character);
    } else {
      collectText(child, characters);
    }
  }
}

export async function modelFontCharacters(ids) {
  const results = new Map();
  for (const id of ids) {
    const { createScene } = await import(`../models/${id}.js`);
    const characters = new Set();
    collectText(createScene(), characters);
    results.set(id, characters);
  }
  return results;
}
