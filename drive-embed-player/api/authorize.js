const crypto = require('crypto');

// Ambil dari environment variable Vercel
const ALLOWED_DOMAINS = (process.env.ALLOWED_DOMAINS || '').split(',').map(d => d.trim().toLowerCase());
const SECRET_KEY = process.env.SECRET_KEY || 'ganti-dengan-secret-anda';
const TOKEN_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 jam

module.exports = async function handler(req, res) {
    // Izinkan request dari browser (CORS)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const { v } = req.query;

    if (!v) {
        return res.status(400).json({ error: 'Parameter tidak valid.' });
    }

    // Decode video ID dari obfuscation (Base64 + Reverse)
    let videoId;
    try {
        videoId = Buffer.from(v, 'base64').toString('utf8').split('').reverse().join('');
        if (!videoId || videoId.length < 10) throw new Error('ID terlalu pendek');
    } catch (e) {
        return res.status(400).json({ error: 'ID video tidak valid.' });
    }

    // Cek domain pengirim dari header Referer atau Origin
    const referer = (req.headers.referer || req.headers.origin || '').toLowerCase();

    // Jika ALLOWED_DOMAINS kosong, tolak semua
    if (!ALLOWED_DOMAINS.length || ALLOWED_DOMAINS[0] === '') {
        return res.status(403).json({ error: 'Tidak ada domain yang diizinkan.' });
    }

    const isDomainAllowed = ALLOWED_DOMAINS.some(domain => referer.includes(domain));

    if (!isDomainAllowed) {
        console.log(`[BLOCKED] Referer: ${referer}`);
        return res.status(403).json({ error: 'Domain Anda tidak diizinkan untuk memutar video ini.' });
    }

    // Buat payload token
    const payload = {
        id: videoId,
        exp: Date.now() + TOKEN_EXPIRY_MS,
    };

    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
        .createHmac('sha256', SECRET_KEY)
        .update(payloadB64)
        .digest('hex');

    const token = `${payloadB64}.${signature}`;

    console.log(`[ALLOWED] Referer: ${referer} | Video ID: ${videoId.substring(0, 6)}...`);

    return res.status(200).json({ token });
};
