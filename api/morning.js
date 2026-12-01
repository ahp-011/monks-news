// Vercel Cron calls this every morning (see vercel.json) and it starts the GitHub
// "Daily issue" workflow. GitHub's own schedule has been starting runs 7-8 hours late,
// so this is the on-time trigger; the GitHub schedule stays as a backup.
// Env (Vercel → Settings → Environment Variables):
//   CRON_SECRET      any long random string; Vercel sends it with each cron call
//   GH_DISPATCH_TOKEN a GitHub fine-grained token for ahp-011/monks-news with Actions: read and write
export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).send('unauthorized');
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) return res.status(500).send('GH_DISPATCH_TOKEN is not set');
  const r = await fetch('https://api.github.com/repos/ahp-011/monks-news/actions/workflows/daily.yml/dispatches', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'monks-news-cron', 'x-github-api-version': '2022-11-28' },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (r.status === 204) return res.status(200).send('daily issue started');
  return res.status(502).send(`GitHub said ${r.status}: ${(await r.text()).slice(0, 300)}`);
}
