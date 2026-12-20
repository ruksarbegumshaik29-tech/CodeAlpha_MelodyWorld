import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3001;

const LANGUAGE_CODES = {
  Telugu: 'te',
  Hindi: 'hi',
  Tamil: 'ta',
  Kannada: 'kn',
  English: 'en',
  All: '',
};

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Melody World backend is running.' });
});

app.get('/api/youtube-search', async (req, res) => {
  try {
    const query = String(req.query.q || '').trim();
    const language = String(req.query.language || 'All');

    if (query.length < 2) {
      return res.status(400).json({ error: 'Enter at least 2 characters.' });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey || apiKey === 'YOUR_YOUTUBE_API_KEY') {
      return res.status(503).json({
        error: 'YouTube API key is not configured on the server.',
      });
    }

    const searchUrl = new URL(
      'https://www.googleapis.com/youtube/v3/search'
    );

    searchUrl.search = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoCategoryId: '10',
      maxResults: '20',
      q: query,
      regionCode: 'IN',
      ...(LANGUAGE_CODES[language]
        ? { relevanceLanguage: LANGUAGE_CODES[language] }
        : {}),
      key: apiKey,
    }).toString();

    const searchResponse = await fetch(searchUrl);

    if (!searchResponse.ok) {
      const errorData = await searchResponse.json();
      console.error('YouTube search error:', errorData);
      return res.status(searchResponse.status).json({
        error: 'YouTube search request failed.',
      });
    }

    const searchData = await searchResponse.json();
    const items = searchData.items || [];
    const videoIds = items
      .map((item) => item.id?.videoId)
      .filter(Boolean);

    if (!videoIds.length) {
      return res.json({ results: [] });
    }

    const detailsUrl = new URL(
      'https://www.googleapis.com/youtube/v3/videos'
    );

    detailsUrl.search = new URLSearchParams({
      part: 'status,contentDetails',
      id: videoIds.join(','),
      key: apiKey,
    }).toString();

    const detailsResponse = await fetch(detailsUrl);

    if (!detailsResponse.ok) {
      return res.status(502).json({
        error: 'Could not check YouTube video availability.',
      });
    }

    const detailsData = await detailsResponse.json();
    const detailsById = new Map(
      (detailsData.items || []).map((item) => [item.id, item])
    );

    const results = items
      .map((item) => {
        const videoId = item.id?.videoId;
        const details = detailsById.get(videoId);

        if (!videoId || !details) return null;

        return {
          videoId,
          title: item.snippet?.title || '',
          channelTitle: item.snippet?.channelTitle || '',
          description: item.snippet?.description || '',
          thumbnail:
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            '',
          embeddable: details.status?.embeddable === true,
          watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        };
      })
      .filter(Boolean);

    res.json({ results });
  } catch (error) {
    console.error('YouTube backend error:', error);
    res.status(500).json({ error: 'YouTube search is temporarily unavailable.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Melody World backend running at http://localhost:${PORT}`);
});
