const crypto = require('crypto');

const SECRET_KEY = process.env.SECRET_KEY || 'ganti-dengan-secret-anda';

module.exports = async function handler(req, res) {
    const { token } = req.query;

    if (!token) {
        return res.status(400).send('Token tidak ditemukan.');
    }

    const parts = token.split('.');
    if (parts.length !== 2) {
        return res.status(403).send('Format token tidak valid.');
    }

    const [payloadB64, signature] = parts;

    // Verifikasi signature HMAC
    const expectedSig = crypto
        .createHmac('sha256', SECRET_KEY)
        .update(payloadB64)
        .digest('hex');

    if (signature !== expectedSig) {
        return res.status(403).send('Token tidak valid.');
    }

    // Decode payload
    let payload;
    try {
        payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    } catch (e) {
        return res.status(400).send('Payload tidak valid.');
    }

    // Cek apakah token sudah expired
    if (Date.now() > payload.exp) {
        return res.status(403).send('Token sudah kadaluarsa. Muat ulang halaman.');
    }

    // Redirect ke Google Drive preview — ID tidak pernah terekspos ke klien sebelum ini
    const driveUrl = `https://drive.google.com/file/d/${payload.id}/preview`;
    
    res.setHeader('Cache-Control', 'no-store');
    return res.redirect(302, driveUrl);
};
