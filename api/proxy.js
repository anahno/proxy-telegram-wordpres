// This script is designed to be deployed on Vercel as a Serverless Function.
// It should be placed inside an `/api` directory in your project.

export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    // Get the Bot Token from Vercel's Environment Variables for security
    const botToken = process.env.BOT_TOKEN;

    if (!botToken) {
        return res.status(500).json({
            ok: false,
            description: 'BOT_TOKEN is not set in environment variables.'
        });
    }

    try {
        // Get the data sent from the WordPress plugin
        const data = req.body;

        // Validate the received data
        if (!data || !data.chat_id || !data.text) {
            return res.status(400).json({
                ok: false,
                description: 'Invalid data received.'
            });
        }

        // Construct the URL for the Telegram API
        const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

        // The payload is already in the correct format from WordPress
        const payload = data;

        // Forward the request to Telegram using native fetch
        const telegramRes = await fetch(telegramApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        // Get the response from Telegram
        const telegramData = await telegramRes.json();

        // Send Telegram's response back to the original caller
        return res.status(telegramRes.status).json(telegramData);

    } catch (error) {
        console.error('Proxy Error:', error);
        return res.status(500).json({
            ok: false,
            description: 'An internal server error occurred.'
        });
    }
}
