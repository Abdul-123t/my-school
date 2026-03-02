'use client';

import { useState, useEffect } from 'react';
import { getMasteryLevel } from '../../lib/masteryEngine';

/**
 * MistakeReviewMode — Reviews wrong answers from past simulations
 * Shows one question at a time, displays correct answer + explanation,
 * tracks improvement within the session.
 *
 * Usage:
 *   <MistakeReviewMode
 *     reviewSession={sessionObject}  ← from useMistakeReview()
 *     onComplete={(results) => handleComplete(results)}
 *     onDismiss={() => setShowReview(false)}
 *   />
 */
export default function MistakeReviewMode({ reviewSession, onComplete, onDismiss }) {
  const [phase, setPhase]           = useState('intro');   // intro | reviewing | complete
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionResults, setSessionResults] = useState([]); // { question, understood: bool }
  const [startTime]                 = useState(Date.now());

  if (!reviewSession) return null;

  // Flatten all questions from all topics
  const allQuestions = reviewSession.topics.flatMap(t =>
    t.questions.map(q => ({ ...q, topic: t.topic }))
  );

  const currentQuestion = allQuestions[currentIndex];
  const totalQuestions  = allQuestions.length;
  const progress        = Math.round((currentIndex / totalQuestions) * 100);

  const handleUnderstood = (understood) => {
    setSessionResults(prev => [...prev, { question: currentQuestion, understood }]);

    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(i => i + 1);
      setShowAnswer(false);
    } else {
      const results = [...sessionResults, { question: currentQuestion, understood }];
      setPhase('complete');
      const timeTaken = Math.round((Date.now() - startTime) / 1000 / 60);
      onComplete?.({ results, timeTaken });
    }
  };

  // ── INTRO SCREEN ──
  if (phase === 'intro') {
    return (
      <div style={styles.overlay}>
        <div style={styles.modal}>
          <div style={styles.introIcon}>🎯</div>
          <h2 style={styles.introTitle}>Mistake Review</h2>
          <p style={styles.introText}>
            You have <strong style={{ color: '#F59E0B' }}>{totalQuestions} questions</strong> you
            got wrong in your last {reviewSession.from_simulations} simulations.
          </p>

          <div style={styles.introTopics}>
            {reviewSession.topics.map(t => (
              <div key={t.topic} style={styles.introTopic}>
                <span style={styles.introTopicName}>{t.topic}</span>
                <span style={styles.introTopicCount}>{t.wrong_count} wrong</span>
              </div>
            ))}
          </div>

          <p style={styles.introEta}>
            ⏱ Estimated time: ~{reviewSession.estimated_minutes} minutes
          </p>

          <div style={styles.introActions}>
            <button style={styles.startBtn} onClick={() => setPhase('reviewing')}>
              Start Review →
            </button>
            <button style={styles.dismissBtn} onClick={onDismiss}>
              Skip for Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── COMPLETE SCREEN ──
  if (phase === 'complete') {
    const understood = sessionResults.filter(r => r.understood).length;
    const percentage = Math.round((understood / totalQuestions) * 100);
    const level = getMasteryLevel(percentage);

    return (
      <div style={styles.overlay}>
        <div style={styles.modal}>
          <div style={{ fontSize: 52, textAlign: 'center', marginBottom: 16 }}>
            {percentage >= 70 ? '🎉' : percentage >= 40 ? '📈' : '💪'}
          </div>
          <h2 style={styles.introTitle}>Review Complete!</h2>

          <div style={styles.completeScore}>
            <span style={{ ...styles.completePct, color: level.color }}>{percentage}%</span>
            <span style={styles.completeLabel}>Understood</span>
          </div>

          <div style={styles.completeStats}>
            <CompleteStat label="✅ Understood"      value={understood}                   color="#10B981" />
            <CompleteStat label="🔁 Still Unclear"   value={totalQuestions - understood}   color="#EF4444" />
            <CompleteStat label="📚 Topics Covered"  value={reviewSession.topics.length}   color="#6366F1" />
          </div>

          <p style={styles.completeMessage}>
            {percentage >= 70
              ? 'Great improvement! Keep practising your weak topics.'
              : percentage >= 40
              ? 'Good effort. Try another review session tomorrow.'
              : 'These topics need more attention. Schedule study time today.'}
          </p>

          <button style={styles.startBtn} onClick={onDismiss}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ── REVIEWING SCREEN ──
  const isMultipleChoice = currentQuestion.options && currentQuestion.options.length > 0;

  return (
    <div style={styles.overlay}>
      <div style={styles.reviewModal}>

        {/* Progress Header */}
        <div style={styles.progressHeader}>
          <div style={styles.progressInfo}>
            <span style={styles.progressCount}>
              {currentIndex + 1} / {totalQuestions}
            </span>
            <span style={styles.progressTopic}>📌 {currentQuestion.topic}</span>
          </div>
          <button style={styles.exitBtn} onClick={onDismiss}>✕</button>
        </div>

        {/* Progress Bar */}
        <div style={styles.progressBarBg}>
          <div style={{ ...styles.progressBarFill, width: `${progress}%` }} />
        </div>

        {/* Wrong Badge */}
        <div style={styles.wrongBadge}>
          ❌ You got this wrong previously
        </div>

        {/* Question */}
        <div style={styles.questionBox}>
          <p style={styles.questionText}>{currentQuestion.question}</p>

          {/* MCQ Options */}
          {isMultipleChoice && (
            <div style={styles.options}>
              {currentQuestion.options.map((opt, i) => {
                const letter = ['A', 'B', 'C', 'D'][i];
                const isCorrect = showAnswer && opt === currentQuestion.correct_answer;
                const wasChosen = opt === currentQuestion.user_answer;

                return (
                  <div
                    key={i}
                    style={{
                      ...styles.option,
                      ...(showAnswer && isCorrect   ? styles.optionCorrect : {}),
                      ...(showAnswer && wasChosen && !isCorrect ? styles.optionWrong : {}),
                    }}
                  >
                    <span style={styles.optionLetter}>{letter}</span>
                    <span style={styles.optionText}>{opt}</span>
                    {showAnswer && isCorrect && <span style={styles.optionCheck}>✓</span>}
                    {showAnswer && wasChosen && !isCorrect && <span style={styles.optionX}>✗</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Your Previous Answer */}
        {!isMultipleChoice && (
          <div style={styles.prevAnswer}>
            <span style={styles.prevAnswerLabel}>Your previous answer:</span>
            <span style={styles.prevAnswerText}>{currentQuestion.user_answer || 'No answer'}</span>
          </div>
        )}

        {/* Show Answer / Explanation */}
        {!showAnswer ? (
          <button style={styles.showAnswerBtn} onClick={() => setShowAnswer(true)}>
            Show Correct Answer & Explanation
          </button>
        ) : (
          <div style={styles.answerSection}>
            {!isMultipleChoice && (
              <div style={styles.correctAnswer}>
                <span style={styles.correctAnswerLabel}>✅ Correct Answer:</span>
                <p style={styles.correctAnswerText}>{currentQuestion.correct_answer}</p>
              </div>
            )}

            {currentQuestion.explanation && (
              <div style={styles.explanation}>
                <span style={styles.explanationLabel}>💡 Explanation</span>
                <p style={styles.explanationText}>{currentQuestion.explanation}</p>
              </div>
            )}

            {/* Understood? */}
            <p style={styles.understoodPrompt}>Did you understand the correct answer?</p>
            <div style={styles.understoodActions}>
              <button
                style={styles.understoodBtn}
                onClick={() => handleUnderstood(true)}
              >
                ✅ Yes, I get it now
              </button>
              <button
                style={{ ...styles.understoodBtn, ...styles.unclearBtn }}
                onClick={() => handleUnderstood(false)}
              >
                🔁 Still unclear
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// COMPLETE STAT COMPONENT
// ─────────────────────────────────────────────

function CompleteStat({ label, value, color }) {
  return (
    <div style={styles.completeStatBox}>
      <span style={{ ...styles.completeStatValue, color }}>{value}</span>
      <span style={styles.completeStatLabel}>{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 2000,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex', alignItems: 'flex-end',
    backdropFilter: 'blur(4px)',
    fontFamily: "'DM Sans', sans-serif",
  },
  modal: {
    width: '100%', maxWidth: 560,
    margin: '0 auto',
    background: '#1A1C2A',
    borderRadius: '20px 20px 0 0',
    padding: '32px 24px 40px',
    maxHeight: '90vh', overflowY: 'auto',
    color: '#E5E7EB',
  },
  reviewModal: {
    width: '100%', maxWidth: 640,
    margin: '0 auto',
    background: '#1A1C2A',
    borderRadius: '20px 20px 0 0',
    padding: '20px 24px 36px',
    maxHeight: '95vh', overflowY: 'auto',
    color: '#E5E7EB',
  },
  introIcon: { fontSize: 52, textAlign: 'center', marginBottom: 12 },
  introTitle: {
    fontSize: 24, fontWeight: 800, color: '#F9FAFB',
    textAlign: 'center', margin: '0 0 10px',
  },
  introText: {
    fontSize: 15, color: '#9CA3AF', textAlign: 'center',
    lineHeight: 1.6, margin: '0 0 20px',
  },
  introTopics: {
    display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20,
  },
  introTopic: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: '#0F1117', borderRadius: 10, padding: '10px 14px',
  },
  introTopicName: { fontSize: 14, color: '#E5E7EB', fontWeight: 500 },
  introTopicCount: {
    fontSize: 13, fontWeight: 700,
    color: '#EF4444', background: '#450A0A',
    padding: '3px 10px', borderRadius: 20,
  },
  introEta: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginBottom: 24 },
  introActions: { display: 'flex', flexDirection: 'column', gap: 10 },
  startBtn: {
    width: '100%', padding: '14px',
    background: '#10B981', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
  },
  dismissBtn: {
    width: '100%', padding: '12px',
    background: 'transparent', border: '1px solid #2D3148',
    color: '#9CA3AF', borderRadius: 12,
    fontSize: 14, cursor: 'pointer',
  },
  progressHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 10,
  },
  progressInfo: { display: 'flex', alignItems: 'center', gap: 12 },
  progressCount: { fontSize: 13, fontWeight: 700, color: '#9CA3AF' },
  progressTopic: { fontSize: 12, color: '#6B7280' },
  exitBtn: {
    background: 'transparent', border: 'none',
    color: '#6B7280', fontSize: 16, cursor: 'pointer',
  },
  progressBarBg: {
    height: 4, background: '#2D3148', borderRadius: 99,
    overflow: 'hidden', marginBottom: 20,
  },
  progressBarFill: {
    height: '100%', background: '#6366F1',
    borderRadius: 99, transition: 'width 0.4s ease',
  },
  wrongBadge: {
    display: 'inline-block',
    background: '#450A0A', color: '#EF4444',
    fontSize: 12, fontWeight: 700,
    padding: '4px 12px', borderRadius: 20, marginBottom: 16,
  },
  questionBox: {
    background: '#0F1117', borderRadius: 14,
    padding: '20px', marginBottom: 16,
  },
  questionText: {
    fontSize: 16, color: '#F9FAFB', lineHeight: 1.6,
    margin: 0, fontWeight: 500,
  },
  options: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 },
  option: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '11px 14px',
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 10, transition: 'all 0.2s',
  },
  optionCorrect: {
    background: '#022C22', borderColor: '#10B981',
  },
  optionWrong: {
    background: '#450A0A', borderColor: '#EF4444',
  },
  optionLetter: {
    width: 24, height: 24,
    background: '#2D3148', borderRadius: 6,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, fontWeight: 700, color: '#9CA3AF',
    flexShrink: 0,
  },
  optionText: { fontSize: 14, color: '#E5E7EB', flex: 1 },
  optionCheck: { color: '#10B981', fontWeight: 800, fontSize: 16 },
  optionX:     { color: '#EF4444', fontWeight: 800, fontSize: 16 },
  prevAnswer: {
    background: '#450A0A', border: '1px solid #EF444433',
    borderRadius: 10, padding: '12px 14px',
    marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 4,
  },
  prevAnswerLabel: { fontSize: 11, fontWeight: 700, color: '#EF4444', textTransform: 'uppercase' },
  prevAnswerText:  { fontSize: 14, color: '#FCA5A5' },
  showAnswerBtn: {
    width: '100%', padding: '13px',
    background: '#6366F1', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
  },
  answerSection: { display: 'flex', flexDirection: 'column', gap: 14 },
  correctAnswer: {
    background: '#022C22', border: '1px solid #10B98133',
    borderRadius: 12, padding: '14px',
  },
  correctAnswerLabel: { fontSize: 11, fontWeight: 700, color: '#10B981', textTransform: 'uppercase' },
  correctAnswerText: { fontSize: 15, color: '#6EE7B7', margin: '6px 0 0', lineHeight: 1.6 },
  explanation: {
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 12, padding: '14px',
  },
  explanationLabel: {
    fontSize: 12, fontWeight: 700, color: '#F59E0B',
    textTransform: 'uppercase', display: 'block', marginBottom: 6,
  },
  explanationText: { fontSize: 14, color: '#D1D5DB', margin: 0, lineHeight: 1.7 },
  understoodPrompt: {
    fontSize: 14, color: '#9CA3AF', textAlign: 'center', margin: '4px 0',
  },
  understoodActions: { display: 'flex', gap: 10 },
  understoodBtn: {
    flex: 1, padding: '12px',
    background: '#10B981', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 13, fontWeight: 700, cursor: 'pointer',
  },
  unclearBtn: {
    background: 'transparent',
    border: '1px solid #2D3148',
    color: '#9CA3AF',
  },
  completeScore: {
    textAlign: 'center', marginBottom: 20,
  },
  completePct: { fontSize: 56, fontWeight: 900, display: 'block' },
  completeLabel: { fontSize: 14, color: '#6B7280' },
  completeStats: { display: 'flex', gap: 10, marginBottom: 20 },
  completeStatBox: {
    flex: 1, background: '#0F1117', borderRadius: 12,
    padding: '14px 10px', textAlign: 'center',
  },
  completeStatValue: { fontSize: 24, fontWeight: 800, display: 'block' },
  completeStatLabel: { fontSize: 11, color: '#6B7280', marginTop: 4, display: 'block' },
  completeMessage: {
    fontSize: 14, color: '#9CA3AF',
    textAlign: 'center', lineHeight: 1.6,
    marginBottom: 20,
  },
};
