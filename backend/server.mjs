#!/usr/bin/env node
/**
 * Optional Mode B AI Transformation Proxy for DNA LAB Superpower Booth.
 * Keeps API keys strictly on the server (never in frontend JS).
 * Ephemeral in-memory processing only: never writes photos to disk.
 *
 * Usage:
 *   AI_IMAGE_ENDPOINT=https://... AI_IMAGE_API_KEY=... node backend/server.mjs
 */

import http from 'node:http';

const PORT = Number(process.env.PORT || 8787);
const AI_ENDPOINT = process.env.AI_IMAGE_ENDPOINT || '';
const AI_API_KEY = process.env.AI_IMAGE_API_KEY || '';

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (req.method !== 'POST' || req.url !== '/api/transform') {
    return sendJson(res, 404, { error: 'Not found' });
  }

  if (!AI_ENDPOINT || !AI_API_KEY) {
    return sendJson(res, 503, { error: 'AI backend not configured' });
  }

  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const { imageBase64, animalId, prompt, width = 960, height = 720 } = body;

    if (!imageBase64 || !animalId || !prompt) {
      return sendJson(res, 400, { error: 'Missing required transformation fields' });
    }

    const upstream = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({ imageBase64, animalId, prompt, width, height }),
    });

    if (!upstream.ok) {
      return sendJson(res, 502, { error: `Upstream AI error (${upstream.status})` });
    }

    const data = await upstream.json();
    if (!data?.imageDataUrl) {
      return sendJson(res, 502, { error: 'Invalid AI response format' });
    }

    return sendJson(res, 200, { imageDataUrl: data.imageDataUrl });
  } catch {
    return sendJson(res, 500, { error: 'Transformation failed' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`DNA LAB AI Transformation Proxy listening on http://127.0.0.1:${PORT}`);
});
