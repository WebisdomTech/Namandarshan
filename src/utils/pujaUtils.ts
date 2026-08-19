export const getCorePujaName = (title: string): string => {
  if (!title) return '';
  const match = title.match(/^(.*?\b(?:Puja|Pooja|Path|Paath|Havan|Yagya|Homam))\b/i);
  if (match) {
    return match[1].trim();
  }
  const forMatch = title.split(/\s+for\s+/i);
  return forMatch[0].trim();
};

export const processPujaHtml = (html: string | undefined, fullTitle: string, coreName: string): string => {
  if (!html) return '';
  if (!fullTitle || !coreName || fullTitle === coreName) return html;
  const escapedTitle = fullTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(escapedTitle, 'gi'), coreName);
};
