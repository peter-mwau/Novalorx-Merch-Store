import dotenv from 'dotenv';
import axios from 'axios';
import crypto from 'crypto';

dotenv.config();

// M-Pesa Configuration
export const MPESA_CONFIG = {
    consumerKey: process.env.MPESA_CONSUMER_KEY,
    consumerSecret: process.env.MPESA_CONSUMER_SECRET,
    passkey: process.env.MPESA_PASSKEY,
    shortCode: process.env.MPESA_SHORTCODE || '174379',
    environment: process.env.MPESA_ENVIRONMENT || 'sandbox',
    callbackUrl: process.env.MPESA_CALLBACK_URL,
    initiatorName: process.env.MPESA_B2C_INITIATOR_NAME,
    securityCredential: process.env.MPESA_B2C_SECURITY_CREDENTIAL,
    b2cResultUrl: process.env.MPESA_B2C_RESULT_URL,
    b2cTimeoutUrl: process.env.MPESA_B2C_TIMEOUT_URL,
};

// Debug: Check credentials
console.log('🔑 M-Pesa Config:');
console.log('  Consumer Key:', MPESA_CONFIG.consumerKey ? `${MPESA_CONFIG.consumerKey.substring(0, 10)}...` : '❌ MISSING');
console.log('  Consumer Secret:', MPESA_CONFIG.consumerSecret ? `${MPESA_CONFIG.consumerSecret.substring(0, 10)}...` : '❌ MISSING');
console.log('  Passkey:', MPESA_CONFIG.passkey ? `${MPESA_CONFIG.passkey.substring(0, 10)}...` : '❌ MISSING');
console.log('  ShortCode:', MPESA_CONFIG.shortCode || '❌ MISSING');
console.log('  Environment:', MPESA_CONFIG.environment);
console.log('  Callback URL:', MPESA_CONFIG.callbackUrl || '❌ MISSING');

// Base URLs
export const MPESA_BASE_URLS = {
    sandbox: 'https://sandbox.safaricom.co.ke',
    production: 'https://api.safaricom.co.ke',
};

export const getBaseUrl = () => {
    return MPESA_BASE_URLS[MPESA_CONFIG.environment] || MPESA_BASE_URLS.sandbox;
};

// Generate OAuth Token
export const getAccessToken = async () => {
    try {
        const auth = Buffer.from(
            `${MPESA_CONFIG.consumerKey}:${MPESA_CONFIG.consumerSecret}`
        ).toString('base64');

        console.log('🔑 Requesting access token...');

        const response = await axios.get(
            `${getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
            {
                headers: {
                    Authorization: `Basic ${auth}`,
                },
            }
        );

        console.log('✅ Access token obtained successfully');
        return response.data.access_token;
    } catch (error) {
        console.error('❌ Error getting access token:', error.response?.data || error.message);
        if (error.response?.data?.error === 'invalid_client') {
            console.error('❌ Invalid Consumer Key or Secret. Please check your credentials.');
        }
        throw new Error('Failed to get M-Pesa access token');
    }
};

// ✅ CORRECT: Generate password for STK Push
// Format: Base64 encode (Shortcode + Passkey + Timestamp)
export const generatePassword = (shortCode, passkey, timestamp) => {
    // Step 1: Concatenate Shortcode + Passkey + Timestamp
    const dataString = `${shortCode}${passkey}${timestamp}`;
    console.log('🔑 Password generation:');
    console.log('  Data string (first 50 chars):', dataString.substring(0, 50) + '...');
    console.log('  Data string length:', dataString.length);

    // Step 2: Base64 encode the concatenated string
    const base64Password = Buffer.from(dataString).toString('base64');
    console.log('  Base64 password (first 30 chars):', base64Password.substring(0, 30) + '...');
    console.log('  Password length:', base64Password.length);

    return base64Password;
};

// Get current timestamp in format YYYYMMDDHHmmss
export const getTimestamp = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}${month}${day}${hours}${minutes}${seconds}`;
};
