// The live server for lobbies, open parties and who is online: server/worker.js on Cloudflare. On your own computer ?live=ws://127.0.0.1:8787 uses another one.
export const LIVE = 'wss://riders-diary.stormfist.workers.dev';
// Supabase project for the leaderboard. It needs supabase/leaderboard.sql: see the README.
// The publishable key is meant to be public; row level security protects the data. Never put a secret key here.
export const SUPABASE_URL = 'https://huhaogbxdvcxflpdgcss.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_PPzNxCBIeVHSez5wcDHi_g_WP_T_M1-';
