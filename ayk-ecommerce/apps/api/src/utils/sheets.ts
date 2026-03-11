import { JWT } from 'google-auth-library';
import { GoogleSpreadsheet } from 'google-spreadsheet';

// Replace with your actual Google Sheet ID
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';

export async function getSheet(serviceAccountJson: string) {
  const creds = JSON.parse(serviceAccountJson);
  const auth = new JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const doc = new GoogleSpreadsheet(SHEET_ID, auth);
  await doc.loadInfo();
  return doc;
}

export function parseVariants(v: string): Array<{ name: string; price: number }> {
  if (!v) return [];
  return v.split(',')
    .map(p => { const [n, pr] = p.split(':'); return { name: n?.trim(), price: Number(pr) }; })
    .filter(x => x.name && !isNaN(x.price));
}

export function serializeVariants(v: Array<{ name: string; price: number }>): string {
  return v.map(x => `${x.name}:${x.price}`).join(', ');
}
