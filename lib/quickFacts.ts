export type QuickFact = { label: string; value: string };

const DEPOSIT_LABELS = ['Initial Funding', 'Minimum Deposit', 'Minimum deposit', 'Starting Deposit', 'Entry Deposit', 'Starting Amount'];

function text(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Quick facts for the top of a review, read from the page's own content so
 * they cannot drift: the minimum deposit.
 */
export function quickFacts(content: string): QuickFact[] {
  const facts: QuickFact[] = [];

  let deposit = '';
  for (const label of DEPOSIT_LABELS) {
    const m = content.match(new RegExp(`<td>${label}</td>\\s*<td>([\\s\\S]*?)</td>`));
    const v = m ? text(m[1]).match(/(?:\$|£|€|AUD|USD|GBP|EUR)\s?\d[\d,]*(?:\.\d+)?/) : null;
    if (v) {
      deposit = v[0].replace(/\s/g, '');
      break;
    }
  }
  if (!deposit) {
    const m = text(content).match(/minimum (?:deposit|funding)[^$£€\d]{0,30}((?:\$|£|€|AUD|USD|GBP|EUR)\s?\d[\d,]*)/i);
    if (m) deposit = m[1].replace(/\s/g, '');
  }
  if (deposit) facts.push({ label: 'Minimum deposit', value: deposit });

  return facts;
}
