/**
 * EduNaija Mastery Engine
 * Handles mastery scoring, status labels, spaced revision scheduling,
 * and mistake review session building.
 */

// ─────────────────────────────────────────────
// MASTERY LEVELS
// ─────────────────────────────────────────────

export const MASTERY_LEVELS = {
  not_started: { min: 0,  max: 0,   label: 'Not Started', emoji: '⬜', color: '#6B7280', bg: '#1F2937' },
  needs_work:  { min: 1,  max: 49,  label: 'Needs Work',  emoji: '🔴', color: '#EF4444', bg: '#450A0A' },
  improving:   { min: 50, max: 74,  label: 'Improving',   emoji: '🟡', color: '#F59E0B', bg: '#451A03' },
  mastered:    { min: 75, max: 89,  label: 'Mastered',    emoji: '🟢', color: '#10B981', bg: '#022C22' },
  expert:      { min: 90, max: 100, label: 'Expert',      emoji: '⭐', color: '#6366F1', bg: '#1E1B4B' },
};

/**
 * Get mastery level config from a percentage score
 */
export function getMasteryLevel(percentage) {
  if (percentage === 0) return { key: 'not_started', ...MASTERY_LEVELS.not_started };
  if (percentage < 50)  return { key: 'needs_work',  ...MASTERY_LEVELS.needs_work  };
  if (percentage < 75)  return { key: 'improving',   ...MASTERY_LEVELS.improving   };
  if (percentage < 90)  return { key: 'mastered',    ...MASTERY_LEVELS.mastered    };
  return                       { key: 'expert',      ...MASTERY_LEVELS.expert      };
}

// ─────────────────────────────────────────────
// MASTERY CALCULATION
// ─────────────────────────────────────────────

/**
 * Calculate mastery percentage for a topic
 * @param {Object} topicData - Firestore topic data
 * @returns {{ percentage: number, level: Object }}
 */
export function calculateMastery(topicData) {
  const {
    questions_attempted = 0,
    questions_correct = 0,
    last_studied_at = null,
    score_history = [],   // Array of { score, date } from last 5 attempts
  } = topicData;

  if (questions_attempted < 3) {
    return { percentage: 0, level: getMasteryLevel(0) };
  }

  // 1. Base accuracy score (60% weight)
  const accuracy = (questions_correct / questions_attempted) * 100;
  const baseScore = accuracy * 0.6;

  // 2. Recency bonus — was it studied recently? (20% weight)
  const recencyScore = getRecencyScore(last_studied_at) * 20;

  // 3. Trend bonus — is performance improving over time? (20% weight)
  const trendScore = getTrendScore(score_history) * 20;

  const percentage = Math.min(100, Math.round(baseScore + recencyScore + trendScore));

  return { percentage, level: getMasteryLevel(percentage) };
}

function getRecencyScore(lastStudiedAt) {
  if (!lastStudiedAt) return 0;
  const daysSince = (Date.now() - new Date(lastStudiedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSince <= 1)  return 1.0;
  if (daysSince <= 3)  return 0.8;
  if (daysSince <= 7)  return 0.6;
  if (daysSince <= 14) return 0.4;
  if (daysSince <= 30) return 0.2;
  return 0;
}

function getTrendScore(scoreHistory) {
  if (!scoreHistory || scoreHistory.length < 2) return 0.5; // Neutral
  const recent = scoreHistory.slice(-3).map(s => s.score);
  const improving = recent.every((s, i) => i === 0 || s >= recent[i - 1]);
  const declining = recent.every((s, i) => i === 0 || s <= recent[i - 1]);
  if (improving) return 1.0;
  if (declining) return 0.0;
  return 0.5;
}

// ─────────────────────────────────────────────
// SPACED REVISION SCHEDULER
// ─────────────────────────────────────────────

/**
 * Schedule the next revision dates based on performance
 * Based on SM-2 spaced repetition principles
 */
export function scheduleRevision(masteryPercentage, currentDate = new Date()) {
  // Intervals in days based on mastery level
  const intervalMap = {
    needs_work: [1, 3, 7, 14],
    improving:  [3, 7, 14, 30],
    mastered:   [7, 14, 30, 60],
    expert:     [14, 30, 60, null],
  };

  const level = getMasteryLevel(masteryPercentage);
  const intervals = intervalMap[level.key] || intervalMap.needs_work;

  const addDays = (date, days) => {
    if (days === null) return null;
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  return {
    next_review_date: addDays(currentDate, intervals[0]),
    full_schedule: intervals.map((days, i) => ({
      session: i + 1,
      date: addDays(currentDate, days),
      label: days ? `Day ${days}` : 'Mastered ✓',
    })),
  };
}

/**
 * Check which topics are due for review today
 */
export function getDueTopics(courses) {
  const today = new Date().toISOString().split('T')[0];
  const due = [];

  courses.forEach(course => {
    (course.topics || []).forEach(topic => {
      if (topic.next_review_date && topic.next_review_date <= today) {
        due.push({ ...topic, course_code: course.course_code, course_name: course.course_name });
      }
    });
  });

  // Sort: most overdue first
  return due.sort((a, b) => new Date(a.next_review_date) - new Date(b.next_review_date));
}

// ─────────────────────────────────────────────
// MISTAKE REVIEW SESSION BUILDER
// ─────────────────────────────────────────────

/**
 * Build a mistake review session from past simulation results
 * @param {Array} simulationResults - Array of past simulation records
 * @param {number} sessionCount - Number of recent simulations to pull from
 */
export function buildMistakeReviewSession(simulationResults, sessionCount = 3) {
  // Get wrong answers from last N simulations
  const recentSims = simulationResults
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, sessionCount);

  const wrongAnswers = recentSims.flatMap(sim =>
    (sim.questions || []).filter(q => !q.correct)
  );

  if (wrongAnswers.length === 0) return null;

  // Group by topic
  const byTopic = wrongAnswers.reduce((acc, q) => {
    const topic = q.topic || 'General';
    if (!acc[topic]) acc[topic] = [];
    acc[topic].push(q);
    return acc;
  }, {});

  // Prioritise: most mistakes first, max 5 questions per topic
  const topics = Object.entries(byTopic)
    .sort(([, a], [, b]) => b.length - a.length)
    .map(([topic, questions]) => ({
      topic,
      wrong_count: questions.length,
      questions: questions.slice(0, 5),
    }));

  const totalQuestions = topics.reduce((sum, t) => sum + t.questions.length, 0);

  return {
    session_type: 'mistake_review',
    total_questions: totalQuestions,
    estimated_minutes: Math.ceil(totalQuestions * 1.5),
    topics,
    from_simulations: recentSims.length,
  };
}

// ─────────────────────────────────────────────
// COURSE OVERALL MASTERY
// ─────────────────────────────────────────────

/**
 * Calculate overall mastery for a course from its topics
 */
export function calculateCourseMastery(topics = []) {
  if (topics.length === 0) return 0;
  const total = topics.reduce((sum, t) => sum + (t.mastery_percentage || 0), 0);
  return Math.round(total / topics.length);
}

/**
 * Calculate leaderboard points for a simulation
 */
export function calculatePoints({ score, time_remaining = 0, streak_days = 0, difficulty = 'medium' }) {
  const base = score * 2;
  const speedBonus = Math.round(time_remaining * 0.1);
  const streakMultiplier = streak_days >= 7 ? 1.2 : streak_days >= 3 ? 1.1 : 1.0;
  const difficultyMultiplier = { easy: 1.0, medium: 1.5, hard: 2.0 }[difficulty] || 1.0;
  return Math.round((base + speedBonus) * streakMultiplier * difficultyMultiplier);
}
