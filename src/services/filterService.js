const SCORE_THRESHOLD = 10;

const evaluatePost = (post, keywords = []) => {
  const title = (post.title || '').toLowerCase();
  const body = (post.selftext || '').toLowerCase();
  const combined = `${title} ${body}`;

  let score = 0;
  const hits = [];

  keywords.forEach((kw) => {
    if (!kw) return;
    if (combined.includes(kw)) {
      score += kw.length > 7 ? 4 : 2;
      hits.push(kw);
    }
  });

  if (/remote/.test(combined)) score += 3;
  if (/contract/.test(combined)) score += 2;
  if (/full[- ]?time|part[- ]?time/.test(combined)) score += 1;
  if (/hiring|looking for/.test(combined)) score += 2;

  return {
    score,
    hits,
    allowed: score >= SCORE_THRESHOLD
  };
};

module.exports = {
  evaluatePost,
  SCORE_THRESHOLD
};
