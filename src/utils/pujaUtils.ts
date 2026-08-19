export const getCorePujaName = (title: string): string => {
  if (!title) return '';
  const match = title.match(/^(.*?\b(?:Puja|Pooja|Path|Paath|Havan|Yagya|Homam))\b/i);
  if (match) {
    return match[1].trim();
  }
  const forMatch = title.split(/\s+for\s+/i);
  return forMatch[0].trim();
};
