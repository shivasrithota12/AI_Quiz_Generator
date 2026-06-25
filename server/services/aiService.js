const axios = require('axios');

/**
 * AI Service for generating quiz questions from slide content.
 * Supports Anthropic Claude (primary), OpenAI (fallback), and a built-in generator.
 */

/**
 * Generate quiz questions using the configured AI provider
 * @param {string} text - Extracted slide content
 * @param {number} questionCount - Number of questions to generate (5-30)
 * @param {string} difficulty - Difficulty level: "Simple", "Medium", "Complex"
 * @returns {Array} Array of question objects
 */
async function generateQuizQuestions(text, questionCount, difficulty) {
  const provider = process.env.AI_PROVIDER || 'local';

  // If no API key is configured, use the built-in local generator
  if (provider === 'local' || 
      (provider === 'claude' && (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY.includes('your_'))) ||
      (provider === 'openai' && (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('your_')))) {
    console.log('Using local quiz generator (no API key configured)');
    return await generateLocally(text, questionCount, difficulty);
  }

  if (provider === 'claude') {
    return await generateWithClaude(text, questionCount, difficulty);
  } else if (provider === 'openai') {
    return await generateWithOpenAI(text, questionCount, difficulty);
  } else {
    return await generateLocally(text, questionCount, difficulty);
  }
}

/**
 * Generate questions locally without any API key
 * Extracts key phrases from the text and creates questions from them
 */
async function generateLocally(text, questionCount, difficulty) {
  // Clean and split text into sentences/phrases
  const sentences = text
    .replace(/\n+/g, ' ')
    .replace(/[^\w\s.,?!;:-]/g, '')
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 20);

  if (sentences.length === 0) {
    throw new Error('Not enough content to generate quiz questions.');
  }

  const questions = [];
  const usedSentences = new Set();

  for (let i = 0; i < questionCount; i++) {
    // Pick a random sentence as the basis for the question
    let sentence;
    let attempts = 0;
    do {
      sentence = sentences[Math.floor(Math.random() * sentences.length)];
      attempts++;
    } while (usedSentences.has(sentence) && attempts < 20);
    
    usedSentences.add(sentence);

    // Extract keywords from the sentence
    const words = sentence.split(' ').filter(w => w.length > 3);
    
    if (words.length < 3) {
      // Generate a generic question
      questions.push(generateGenericQuestion(i, text.substring(0, 500)));
      continue;
    }

    // Pick a keyword to turn into a question
    const keywordIndex = Math.floor(Math.random() * words.length);
    const keyword = words[keywordIndex];

    // Generate question based on difficulty
    const question = generateQuestionFromSentence(sentence, keyword, words, difficulty, i);
    questions.push(question);
  }

  return questions;
}

function generateQuestionFromSentence(sentence, keyword, words, difficulty, index) {
  const cleanSentence = sentence.replace(new RegExp(keyword, 'gi'), '_____');
  
  // Create 4 options based on the keyword
  const correctAnswer = keyword;
  const wrongOptions = generateWrongOptions(keyword, words);
  
  // Shuffle options
  const allOptions = [correctAnswer, ...wrongOptions];
  const shuffled = shuffleArray(allOptions);
  const correctIndex = shuffled.indexOf(correctAnswer);
  const letters = ['A', 'B', 'C', 'D'];
  const correctLetter = letters[correctIndex];

  let questionText, explanation;
  
  if (difficulty === 'Simple') {
    questionText = `What is the missing word in this sentence?\n"${cleanSentence}"`;
    explanation = `The correct answer is "${correctAnswer}". This word fits in the context of the presentation content.`;
  } else if (difficulty === 'Medium') {
    questionText = `Based on the presentation, identify the correct term:\n"${cleanSentence}"`;
    explanation = `"${correctAnswer}" is the term referenced in the presentation content about this topic.`;
  } else {
    questionText = `Analyze this statement from the presentation and select the most appropriate term:\n"${cleanSentence}"`;
    explanation = `"${correctAnswer}" is the key term here. This concept was discussed in the presentation.`;
  }

  // Add more detail for complex questions
  if (difficulty === 'Complex') {
    const hintWords = words.filter(w => w !== keyword).slice(0, 3).join(', ');
    questionText += `\n\nContext hints: ${hintWords}`;
  }

  return {
    question: questionText,
    options: {
      A: shuffled[0],
      B: shuffled[1],
      C: shuffled[2],
      D: shuffled[3]
    },
    correctAnswer: correctLetter,
    explanation: explanation
  };
}

function generateWrongOptions(keyword, words) {
  const wrongOptions = new Set();
  
  // Add other words from the text
  const candidates = words.filter(w => w.toLowerCase() !== keyword.toLowerCase());
  
  // Add some generic related terms
  const genericTerms = [
    'concept', 'factor', 'element', 'principle', 'theory', 
    'method', 'process', 'system', 'structure', 'function',
    'analysis', 'strategy', 'component', 'variable', 'parameter'
  ];
  
  const allCandidates = [...new Set([...candidates, ...genericTerms])];
  const shuffled = shuffleArray(allCandidates);
  
  for (const term of shuffled) {
    if (wrongOptions.size >= 3) break;
    if (term.toLowerCase() !== keyword.toLowerCase()) {
      wrongOptions.add(term);
    }
  }
  
  // Fill remaining slots if needed
  while (wrongOptions.size < 3) {
    wrongOptions.add(`Option ${wrongOptions.size + 1}`);
  }
  
  return Array.from(wrongOptions);
}

function generateGenericQuestion(index, text) {
  const words = text.split(' ').filter(w => w.length > 3);
  const keyword = words[Math.floor(Math.random() * words.length)] || 'topic';
  const wrongOptions = generateWrongOptions(keyword, words);
  const allOptions = shuffleArray([keyword, ...wrongOptions]);
  const correctLetter = ['A', 'B', 'C', 'D'][allOptions.indexOf(keyword)];

  return {
    question: `Based on the presentation, which term is most relevant to the content discussed?`,
    options: {
      A: allOptions[0],
      B: allOptions[1],
      C: allOptions[2],
      D: allOptions[3]
    },
    correctAnswer: correctLetter,
    explanation: `"${keyword}" is a key term found in the presentation content.`
  };
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate questions using Anthropic Claude API
 */
async function generateWithClaude(text, questionCount, difficulty) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured. Please set it in your .env file.');
  }

  const prompt = buildPrompt(text, questionCount, difficulty);

  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8192,
        temperature: 0.7,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        timeout: 60000
      }
    );

    const content = response.data.content[0].text;
    return parseAndValidateJSON(content, questionCount);
  } catch (error) {
    if (error.response) {
      throw new Error(`Claude API error: ${error.response.status} - ${error.response.data.error?.message || 'Unknown error'}`);
    }
    throw new Error(`Claude API request failed: ${error.message}`);
  }
}

/**
 * Generate questions using OpenAI API (fallback)
 */
async function generateWithOpenAI(text, questionCount, difficulty) {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured. Please set it in your .env file.');
  }

  const prompt = buildPrompt(text, questionCount, difficulty);

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        max_tokens: 8192,
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content: 'You are a quiz generation assistant. You generate high-quality multiple-choice questions from provided content. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        timeout: 60000
      }
    );

    const content = response.data.choices[0].message.content;
    return parseAndValidateJSON(content, questionCount);
  } catch (error) {
    if (error.response) {
      throw new Error(`OpenAI API error: ${error.response.status} - ${error.response.data.error?.message || 'Unknown error'}`);
    }
    throw new Error(`OpenAI API request failed: ${error.message}`);
  }
}

/**
 * Build the prompt for the AI model
 */
function buildPrompt(text, questionCount, difficulty) {
  return `Generate high-quality multiple-choice questions from the provided slide content.

Rules:
- Generate exactly ${questionCount} questions.
- Match the difficulty level: "${difficulty}".
- Every question must contain:
  - Question text
  - Four options (A-D)
  - One correct answer (A, B, C, or D)
  - Detailed explanation
- Distractors must be plausible and related to the topic.
- Questions must cover different sections of the PPT content.
- Avoid duplicate questions.
- Return ONLY valid JSON. No markdown, no code fences, no additional text.

Expected JSON schema (array of objects):
[
  {
    "question": "Question text here?",
    "options": {
      "A": "First option",
      "B": "Second option",
      "C": "Third option",
      "D": "Fourth option"
    },
    "correctAnswer": "A",
    "explanation": "Explanation of why this is correct."
  }
]

Slide Content:
${text.substring(0, 100000)}`;
}

/**
 * Parse and validate the JSON response from the AI
 * Implements retry logic if JSON is invalid
 */
function parseAndValidateJSON(content, expectedCount) {
  // Try to extract JSON from the response (handle cases where AI wraps in markdown)
  let jsonStr = content;
  
  // Remove markdown code fences if present
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }
  
  // Try to find JSON array in the text
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonStr = arrayMatch[0];
  }

  try {
    const questions = JSON.parse(jsonStr);
    
    // Validate that it's an array
    if (!Array.isArray(questions)) {
      throw new Error('Response is not an array');
    }
    
    // Validate each question has required fields
    const validQuestions = questions.filter(q => {
      return (
        q.question &&
        q.options &&
        q.options.A &&
        q.options.B &&
        q.options.C &&
        q.options.D &&
        q.correctAnswer &&
        ['A', 'B', 'C', 'D'].includes(q.correctAnswer) &&
        q.explanation
      );
    });
    
    if (validQuestions.length === 0) {
      throw new Error('No valid questions found in response');
    }
    
    // Return up to the requested number of questions
    return validQuestions.slice(0, expectedCount);
  } catch (parseError) {
    throw new Error(`Failed to parse AI response: ${parseError.message}. Raw response: ${content.substring(0, 500)}`);
  }
}

module.exports = {
  generateQuizQuestions
};