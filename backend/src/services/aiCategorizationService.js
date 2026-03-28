const Groq = require('groq-sdk');

const groq = process.env.GROQ_API_KEY 
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

// DSA Category Taxonomy
const CATEGORIES = {
  'Arrays': ['Two Pointers', 'Sliding Window', 'Prefix Sum', 'Kadane\'s Algorithm', 'Sorting', 'Binary Search', 'Subarray Problems'],
  'Strings': ['Pattern Matching', 'Anagrams', 'Palindromes', 'String Manipulation', 'KMP', 'Rabin-Karp'],
  'Linked Lists': ['Traversal', 'Reversal', 'Fast & Slow Pointers', 'Merge', 'Cycle Detection'],
  'Stacks': ['Monotonic Stack', 'Expression Evaluation', 'Parentheses Matching', 'Next Greater Element'],
  'Queues': ['BFS', 'Monotonic Queue', 'Circular Queue', 'Priority Queue'],
  'Trees': ['Traversal', 'Binary Search Tree', 'Height & Depth', 'Path Problems', 'Lowest Common Ancestor', 'Tree Construction', 'Counting Nodes'],
  'Graphs': ['BFS', 'DFS', 'Shortest Path', 'Topological Sort', 'Union Find', 'Minimum Spanning Tree', 'Cycle Detection'],
  'Dynamic Programming': ['1D DP', '2D DP', 'Knapsack', 'LCS', 'LIS', 'Matrix Chain', 'State Machine', 'Interval DP'],
  'Recursion & Backtracking': ['Subset Generation', 'Permutations', 'Combinations', 'N-Queens', 'Sudoku', 'Path Finding'],
  'Greedy': ['Interval Scheduling', 'Activity Selection', 'Huffman Coding', 'Fractional Knapsack'],
  'Hashing': ['Hash Map', 'Hash Set', 'Frequency Counting', 'Two Sum Pattern'],
  'Heap': ['Top K Elements', 'Median Finding', 'Merge K Sorted', 'Heap Sort'],
  'Binary Search': ['Search Space', 'Rotated Array', 'Peak Finding', 'Minimum/Maximum'],
  'Bit Manipulation': ['XOR Problems', 'Bit Masking', 'Power of Two', 'Single Number'],
  'Math': ['Number Theory', 'GCD/LCM', 'Prime Numbers', 'Combinatorics', 'Geometry'],
  'Trie': ['Prefix Search', 'Autocomplete', 'Word Search'],
  'Segment Tree': ['Range Queries', 'Range Updates', 'Lazy Propagation'],
  'Miscellaneous': ['Design', 'Simulation', 'Implementation', 'Other']
};

const SYSTEM_PROMPT = `You are a DSA (Data Structures and Algorithms) expert. Given a problem title and platform, categorize it into the appropriate category, subcategory, difficulty, and key concepts.

Available Categories and Subcategories:
${Object.entries(CATEGORIES).map(([cat, subs]) => `- ${cat}: ${subs.join(', ')}`).join('\n')}

Respond ONLY with valid JSON in this exact format:
{
  "category": "main category from above list",
  "subcategory": "subcategory from above list (or most relevant one)",
  "difficulty": "Easy|Medium|Hard",
  "concepts": ["concept1", "concept2", "concept3"]
}

Rules:
1. Choose the MOST relevant category based on the primary technique used
2. Concepts should be specific DSA techniques (max 4 concepts)
3. If unsure, choose "Miscellaneous" category
4. Always return valid JSON, nothing else`;

/**
 * Categorize a problem using Groq AI
 * @param {string} title - Problem title
 * @param {string} platform - Platform name (leetcode, codeforces, etc.)
 * @param {string} url - Problem URL for additional context
 * @returns {Object} Categorization result
 */
async function categorizeProblem(title, platform, url) {
  if (!groq) {
    console.log('[AI] Groq not configured, using fallback categorization');
    return fallbackCategorization(title);
  }

  try {
    const userPrompt = `Categorize this DSA problem:
Title: "${title}"
Platform: ${platform}
URL: ${url}

Return JSON only.`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.1,
      max_tokens: 200,
      response_format: { type: 'json_object' }
    });

    const responseText = completion.choices[0]?.message?.content;
    
    if (!responseText) {
      console.log('[AI] Empty response, using fallback');
      return fallbackCategorization(title);
    }

    const parsed = JSON.parse(responseText);
    
    // Validate the response
    if (!parsed.category || !CATEGORIES[parsed.category]) {
      parsed.category = 'Miscellaneous';
    }
    
    if (!parsed.subcategory) {
      parsed.subcategory = CATEGORIES[parsed.category]?.[0] || 'Other';
    }
    
    if (!['Easy', 'Medium', 'Hard'].includes(parsed.difficulty)) {
      parsed.difficulty = 'Medium';
    }
    
    if (!Array.isArray(parsed.concepts)) {
      parsed.concepts = [];
    }

    console.log(`[AI] Categorized "${title}" → ${parsed.category}/${parsed.subcategory}`);
    
    return {
      category: parsed.category,
      subcategory: parsed.subcategory,
      difficulty: parsed.difficulty,
      concepts: parsed.concepts.slice(0, 4) // Max 4 concepts
    };
  } catch (error) {
    console.error('[AI] Categorization error:', error.message);
    return fallbackCategorization(title);
  }
}

/**
 * Fallback categorization using keyword matching
 */
function fallbackCategorization(title) {
  const titleLower = title.toLowerCase();
  
  // More comprehensive keyword map with priority ordering
  const keywordMap = [
    // Trees - most specific first
    { keywords: ['binary search tree', 'bst'], result: { category: 'Trees', subcategory: 'Binary Search Tree', concepts: ['BST', 'Tree Traversal'] } },
    { keywords: ['binary tree', 'tree traversal', 'inorder', 'preorder', 'postorder'], result: { category: 'Trees', subcategory: 'Traversal', concepts: ['Tree Traversal', 'Recursion'] } },
    { keywords: ['lca', 'lowest common ancestor'], result: { category: 'Trees', subcategory: 'Lowest Common Ancestor', concepts: ['LCA', 'Tree'] } },
    { keywords: ['tree depth', 'tree height', 'max depth'], result: { category: 'Trees', subcategory: 'Height & Depth', concepts: ['DFS', 'Recursion'] } },
    { keywords: ['tree'], result: { category: 'Trees', subcategory: 'Traversal', concepts: ['Tree'] } },
    
    // Graphs
    { keywords: ['shortest path', 'dijkstra'], result: { category: 'Graphs', subcategory: 'Shortest Path', concepts: ['Dijkstra', 'BFS'] } },
    { keywords: ['topological', 'course schedule'], result: { category: 'Graphs', subcategory: 'Topological Sort', concepts: ['Topological Sort', 'DFS'] } },
    { keywords: ['union find', 'disjoint'], result: { category: 'Graphs', subcategory: 'Union Find', concepts: ['Union Find'] } },
    { keywords: ['graph', 'bfs'], result: { category: 'Graphs', subcategory: 'BFS', concepts: ['BFS'] } },
    { keywords: ['dfs'], result: { category: 'Graphs', subcategory: 'DFS', concepts: ['DFS'] } },
    
    // Dynamic Programming
    { keywords: ['climbing stair', 'climb stair', 'fibonacci', 'house robber'], result: { category: 'Dynamic Programming', subcategory: '1D DP', concepts: ['1D DP', 'Memoization'] } },
    { keywords: ['longest common', 'lcs'], result: { category: 'Dynamic Programming', subcategory: 'LCS', concepts: ['LCS', '2D DP'] } },
    { keywords: ['longest increasing', 'lis'], result: { category: 'Dynamic Programming', subcategory: 'LIS', concepts: ['LIS', 'DP'] } },
    { keywords: ['knapsack', '0/1 knapsack'], result: { category: 'Dynamic Programming', subcategory: 'Knapsack', concepts: ['Knapsack', 'DP'] } },
    { keywords: ['coin change', 'minimum coin'], result: { category: 'Dynamic Programming', subcategory: '1D DP', concepts: ['DP', 'Unbounded Knapsack'] } },
    { keywords: ['dp', 'dynamic', 'memoization'], result: { category: 'Dynamic Programming', subcategory: '1D DP', concepts: ['DP'] } },
    
    // Graphs - earlier in priority
    { keywords: ['number of island', 'island', 'flood fill'], result: { category: 'Graphs', subcategory: 'DFS', concepts: ['DFS', 'Matrix Traversal'] } },
    // Linked Lists
    { keywords: ['reverse linked', 'reverse list'], result: { category: 'Linked Lists', subcategory: 'Reversal', concepts: ['Linked List', 'Reversal'] } },
    { keywords: ['merge list', 'merge sorted'], result: { category: 'Linked Lists', subcategory: 'Merge', concepts: ['Linked List', 'Merge'] } },
    { keywords: ['cycle', 'loop detection'], result: { category: 'Linked Lists', subcategory: 'Cycle Detection', concepts: ['Fast & Slow Pointers'] } },
    { keywords: ['linked list', 'listnode'], result: { category: 'Linked Lists', subcategory: 'Traversal', concepts: ['Linked List'] } },
    
    // Arrays
    { keywords: ['two sum'], result: { category: 'Hashing', subcategory: 'Two Sum Pattern', concepts: ['Hash Map', 'Two Sum'] } },
    { keywords: ['three sum', '3sum'], result: { category: 'Arrays', subcategory: 'Two Pointers', concepts: ['Two Pointers', 'Sorting'] } },
    { keywords: ['sliding window', 'subarray sum'], result: { category: 'Arrays', subcategory: 'Sliding Window', concepts: ['Sliding Window'] } },
    { keywords: ['maximum subarray', 'kadane'], result: { category: 'Arrays', subcategory: 'Kadane\'s Algorithm', concepts: ['Kadane', 'DP'] } },
    { keywords: ['prefix sum'], result: { category: 'Arrays', subcategory: 'Prefix Sum', concepts: ['Prefix Sum'] } },
    { keywords: ['rotate array', 'rotation'], result: { category: 'Arrays', subcategory: 'Two Pointers', concepts: ['Array Rotation'] } },
    { keywords: ['sort', 'sorting'], result: { category: 'Arrays', subcategory: 'Sorting', concepts: ['Sorting'] } },
    { keywords: ['array', 'subarray'], result: { category: 'Arrays', subcategory: 'Two Pointers', concepts: ['Arrays'] } },
    
    // Strings
    { keywords: ['anagram'], result: { category: 'Strings', subcategory: 'Anagrams', concepts: ['Hash Map', 'Sorting'] } },
    { keywords: ['palindrome'], result: { category: 'Strings', subcategory: 'Palindromes', concepts: ['Two Pointers', 'String'] } },
    { keywords: ['substring', 'window'], result: { category: 'Strings', subcategory: 'Sliding Window', concepts: ['Sliding Window'] } },
    { keywords: ['string', 'character'], result: { category: 'Strings', subcategory: 'String Manipulation', concepts: ['String'] } },
    
    // Binary Search
    { keywords: ['binary search', 'search in rotated', 'find minimum', 'peak element'], result: { category: 'Binary Search', subcategory: 'Search Space', concepts: ['Binary Search'] } },
    
    // Recursion & Backtracking
    { keywords: ['permutation'], result: { category: 'Recursion & Backtracking', subcategory: 'Permutations', concepts: ['Backtracking', 'Recursion'] } },
    { keywords: ['combination', 'subset'], result: { category: 'Recursion & Backtracking', subcategory: 'Combinations', concepts: ['Backtracking', 'Recursion'] } },
    { keywords: ['n-queen', 'sudoku'], result: { category: 'Recursion & Backtracking', subcategory: 'N-Queens', concepts: ['Backtracking'] } },
    { keywords: ['backtrack', 'generate'], result: { category: 'Recursion & Backtracking', subcategory: 'Subset Generation', concepts: ['Backtracking'] } },
    
    // Stacks & Queues
    { keywords: ['next greater', 'monotonic'], result: { category: 'Stacks', subcategory: 'Monotonic Stack', concepts: ['Monotonic Stack'] } },
    { keywords: ['valid parenthes', 'bracket'], result: { category: 'Stacks', subcategory: 'Parentheses Matching', concepts: ['Stack'] } },
    { keywords: ['stack'], result: { category: 'Stacks', subcategory: 'Monotonic Stack', concepts: ['Stack'] } },
    { keywords: ['queue'], result: { category: 'Queues', subcategory: 'BFS', concepts: ['Queue'] } },
    
    // Heap
    { keywords: ['top k', 'kth largest', 'kth smallest'], result: { category: 'Heap', subcategory: 'Top K Elements', concepts: ['Heap', 'Priority Queue'] } },
    { keywords: ['median', 'find median'], result: { category: 'Heap', subcategory: 'Median Finding', concepts: ['Two Heaps'] } },
    { keywords: ['heap', 'priority'], result: { category: 'Heap', subcategory: 'Top K Elements', concepts: ['Heap'] } },
    
    // Bit Manipulation
    { keywords: ['single number', 'xor', 'bit'], result: { category: 'Bit Manipulation', subcategory: 'XOR Problems', concepts: ['XOR', 'Bit Manipulation'] } },
    { keywords: ['power of two', 'count bit'], result: { category: 'Bit Manipulation', subcategory: 'Power of Two', concepts: ['Bit Manipulation'] } },
    
    // Trie
    { keywords: ['trie', 'prefix tree', 'autocomplete', 'word search'], result: { category: 'Trie', subcategory: 'Prefix Search', concepts: ['Trie'] } },
    
    // Math
    { keywords: ['prime', 'gcd', 'lcm', 'factorial'], result: { category: 'Math', subcategory: 'Number Theory', concepts: ['Math'] } },
  ];
  
  for (const { keywords, result } of keywordMap) {
    for (const keyword of keywords) {
      if (titleLower.includes(keyword)) {
        return {
          ...result,
          difficulty: 'Medium'
        };
      }
    }
  }

  return {
    category: 'Miscellaneous',
    subcategory: 'Implementation',
    difficulty: 'Medium',
    concepts: []
  };
}

/**
 * Get available categories
 */
function getCategories() {
  return CATEGORIES;
}

module.exports = {
  categorizeProblem,
  getCategories,
  CATEGORIES
};
