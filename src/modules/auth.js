import { createRemoteJWKSet, jwtVerify } from 'jose';
import dotenv from 'dotenv';

dotenv.config();

const AURA_AUTH_URL = process.env.AURA_AUTH_URL || 'http://localhost:3000';
const CLIENT_ID = process.env.CLIENT_ID || '';

let JWKS;

async function getJWKS() {
    if (!JWKS) {
        const configRes = await fetch(`${AURA_AUTH_URL}/.well-known/openid-configuration`);
        const oidcConfig = await configRes.json();
        JWKS = createRemoteJWKSet(new URL(oidcConfig.jwks_uri));
    }
    return JWKS;
}

export async function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token missing' });
    }

    try {
        const jwks = await getJWKS();
        const { payload } = await jwtVerify(token, jwks, {
            issuer: AURA_AUTH_URL,
            audience: CLIENT_ID,
        });

        req.user = payload;
        next();
    } catch (err) {
        console.error('Token validation failed:', err.message);
        return res.status(403).json({ error: 'Invalid or expired token' });
    }
}

export async function validateSocketToken(token) {
    if (!token) throw new Error('Token missing');

    try {
        const jwks = await getJWKS();
        const { payload } = await jwtVerify(token, jwks, {
            issuer: AURA_AUTH_URL,
        });
        return payload;
    } catch (err) {
        throw new Error(`Invalid token: ${err.message}`);
    }
}
