/**
 * URL Parser Service
 * Extracts platform and problem info from DSA problem URLs
 */

const PLATFORM_PATTERNS = {
  leetcode: {
    pattern: /leetcode\.com\/problems\/([a-z0-9-]+)/i,
    name: 'leetcode',
    titleFromSlug: (slug) => slug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  },
  codeforces: {
    pattern: /codeforces\.com\/(?:problemset\/)?problem\/(\d+)\/([A-Z]\d?)/i,
    name: 'codeforces',
    titleFromSlug: (contestId, problemIndex) => `Problem ${contestId}${problemIndex}`
  },
  hackerrank: {
    pattern: /hackerrank\.com\/challenges\/([a-z0-9-]+)/i,
    name: 'hackerrank',
    titleFromSlug: (slug) => slug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  },
  geeksforgeeks: {
    pattern: /geeksforgeeks\.org\/problems\/([a-z0-9-]+)/i,
    name: 'geeksforgeeks',
    titleFromSlug: (slug) => slug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  },
  codechef: {
    pattern: /codechef\.com\/problems\/([A-Z0-9]+)/i,
    name: 'codechef',
    titleFromSlug: (slug) => slug
  }
};

/**
 * Parse a problem URL and extract platform info
 * @param {string} url - The problem URL
 * @returns {Object|null} - Parsed problem info or null if not recognized
 */
function parseUrl(url) {
  if (!url || typeof url !== 'string') {
    return null;
  }

  // Clean URL
  const cleanUrl = url.trim().toLowerCase();

  // Try each platform pattern
  for (const [key, config] of Object.entries(PLATFORM_PATTERNS)) {
    const match = url.match(config.pattern);
    
    if (match) {
      let problemId, title;

      if (key === 'codeforces') {
        // Codeforces has contest ID + problem index
        problemId = `${match[1]}${match[2]}`;
        title = config.titleFromSlug(match[1], match[2]);
      } else {
        problemId = match[1];
        title = config.titleFromSlug(match[1]);
      }

      // Normalize URL
      const normalizedUrl = normalizeUrl(url, config.name);

      return {
        platform: config.name,
        problemId,
        title,
        url: normalizedUrl || url
      };
    }
  }

  return null;
}

/**
 * Normalize URL to a canonical form
 */
function normalizeUrl(url, platform) {
  try {
    const urlObj = new URL(url);
    
    // Remove trailing slashes and query params for consistency
    let pathname = urlObj.pathname.replace(/\/+$/, '');
    
    return `${urlObj.protocol}//${urlObj.hostname}${pathname}`;
  } catch {
    return url;
  }
}

/**
 * Check if URL is from a supported platform
 */
function isSupportedUrl(url) {
  return parseUrl(url) !== null;
}

/**
 * Get list of supported platforms
 */
function getSupportedPlatforms() {
  return Object.keys(PLATFORM_PATTERNS);
}

module.exports = {
  parseUrl,
  isSupportedUrl,
  getSupportedPlatforms
};
