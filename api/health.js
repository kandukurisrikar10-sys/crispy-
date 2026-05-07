// Vercel Serverless Function - Health Check

export default function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
}
