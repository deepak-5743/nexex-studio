// Takes a query from the website form and passes it to the private Google Sheet.
// The two settings below live only in Netlify (Project configuration > Environment variables):
//   QUERY_URL     the web app link of the Google script
//   QUERY_SECRET  the long password the Google script made
// If anything goes wrong this answers "not saved", so the page never says "sent" by mistake.
const SERVICES = ['Website design', 'SEO', 'Google Business Profile', 'Content writing',
  'Social media management', 'Product photo and video shoots', 'Influencer marketing', 'Branding and logos',
  'Not sure yet, please guide me'];
const EMAIL = 'contact@nexex.co';
const clean = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);
const line = (v, max) => clean(v, max).replace(/\s+/g, ' ');

// The project someone chose, with a link to its video for the team. The link is made here, never taken from the visitor.
const SITE = (process.env.URL || 'https://nexex.co').replace(/\/$/, '');
const refer = d => { const ref = line(d.ref, 160), clip = line(d.clip, 60); return ref && /^[a-z0-9-]+$/.test(clip) ? `${ref} | ${SITE}/work/${clip}.mp4` : ref; };

export default async (req) => {
  const json = (req.headers.get('content-type') || '').includes('application/json');
  const answer = (status, body) => json
    ? Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
    : new Response(`<!doctype html><meta name="viewport" content="width=device-width"><title>Nexex Studio</title><body style="font:18px/1.5 sans-serif;background:#fff;color:#161817;padding:12vh 8vw"><p>${body.saved ? 'Thank you. We have your query and our team will contact you soon.' : `Your query was not sent. Please go back and check the form, or write to us at ${EMAIL}.`}</p><p><a style="color:inherit" href="/">Back to the website</a></p>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

  if (req.method !== 'POST') return answer(405, { saved: false });
  let d;
  try {
    const raw = await req.text();
    if (raw.length > 60000) return answer(413, { saved: false });
    const p = new URLSearchParams(json ? '' : raw);
    d = json ? JSON.parse(raw) : { ...Object.fromEntries(p), service: p.getAll('service') };
  } catch { return answer(400, { saved: false }); }
  if (!d || typeof d !== 'object') return answer(400, { saved: false });

  // Quiet spam checks: a hidden box people never see, and forms filled faster than anyone can type
  if (clean(d.leave_empty, 50) || (json && !(Number(d.seconds) >= 2))) return answer(400, { saved: false });

  const q = {
    id: line(d.id, 40), name: line(d.name, 120), email: line(d.email, 160), phone: line(d.phone, 24),
    site: line(d.site, 300), service: SERVICES.filter(s => [].concat(d.service).includes(s)).join(', '),
    ref: refer(d), project: clean(d.project, 60000),
  };
  const words = (q.project.match(/\S+/g) || []).length;
  const phone = /^[+()\d\s.-]+$/.test(q.phone) && q.phone.replace(/\D/g, '').length >= 7;
  if (!q.name || !phone || !q.service || q.project.length > 10000 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(q.email) || words > 200) return answer(422, { saved: false });

  const { QUERY_URL, QUERY_SECRET } = process.env;
  if (!QUERY_URL || !QUERY_SECRET) { console.error('QUERY_URL or QUERY_SECRET is missing'); return answer(503, { saved: false }); }
  try {
    const r = await fetch(QUERY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...q, secret: QUERY_SECRET }), signal: AbortSignal.timeout(25000) });
    const out = await r.json();
    if (out.saved === true) return answer(200, { saved: true, replied: out.replied === true });
    console.error('The Google script did not save it:', out.why);
  } catch (e) { console.error('Could not reach the Google script:', e.message); }
  return answer(502, { saved: false });
};

export const config = { path: '/api/query', rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
