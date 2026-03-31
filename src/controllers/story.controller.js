import { Story } from '../models/Story.js';

export const getPublishedStories = async (req, res) => {
  try {
    const stories = await Story.find({ published: true })
      .select('title slug coverImage updatedAt')
      .sort({ updatedAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const getStoryBySlug = async (req, res) => {
  try {
    const story = await Story.findOne({ slug: req.params.slug, published: true });
    if (!story) return res.status(404).json({ error: 'Story not found' });
    res.json(story);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
