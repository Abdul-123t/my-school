'use client';

import { useState } from 'react';
import { getMasteryLevel, scheduleRevision } from '../../lib/masteryEngine';
import { useUpdateTopicMastery, useAddTopic } from '../../hooks/useCourses';

/**
 * TopicMasteryTracker — Detailed course view
 * Shows per-topic mastery with animated bars, status labels,
 * revision schedule, and quick study launch.
 *
 * Usage:
 *   <TopicMasteryTracker
 *     userId={user.uid}
 *     course={courseObject}
 *     onStudyTopic={(course, topic) => launchStudySession(course, topic)}
 *     onBack={() => router.back()}
 *   />
 */
export default function TopicMasteryTracker({ userId, course, onStudyTopic, onBack }) {
  const { updateTopicMastery, loading: updating } = useUpdateTopicMastery();
  const { addTopic } = useAddTopic();
  const [expandedTopic, setExpandedTopic] = useState(null);
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [filter, setFilter] = useState('all'); // all | needs_work | improving | mastered

  const topics = course.topics || [];

  const filteredTopics = topics.filter(t => {
    if (filter === 'all') return true;
    const { key } = getMasteryLevel(t.mastery_percentage || 0);
    if (filter === 'needs_work') return key === 'needs_work' || key === 'not_started';
    return key === filter;
  });

  // Sort: weakest first by default
  const sortedTopics = [...filteredTopics].sort((a, b) =>
    (a.mastery_percentage || 0) - (b.mastery_percentage || 0)
  );

  const handleAddTopic = async () => {
    if (!newTopicName.trim()) return;
    await addTopic(course.id, newTopicName.trim());
    setNewTopicName('');
    setShowAddTopic(false);
  };

  const needsWorkCount  = topics.filter(t => (getMasteryLevel(t.mastery_percentage || 0).key === 'needs_work' || getMasteryLevel(t.mastery_percentage || 0).key === 'not_started')).length;
  const improvingCount  = topics.filter(t => getMasteryLevel(t.mastery_percentage || 0).key === 'improving').length;
  const masteredCount   = topics.filter(t => ['mastered', 'expert'].includes(getMasteryLevel(t.mastery_percentage || 0).key)).length;

  return (
    <div style={styles.container}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={onBack}>← Back</button>
        <div style={styles.headerContent}>
          <span style={styles.courseCode}>{course.course_code}</span>
          <h1 style={styles.courseName}>{course.course_name}</h1>
          <span style={styles.courseMeta}>
            {course.level} Level · {course.department?.replace(/_/g, ' ')}
          </span>
        </div>
        <OverallMasteryRing percentage={course.overall_mastery || 0} />
      </div>

      {/* ── Summary Stats ── */}
      <div style={styles.statsRow}>
        <StatPill label="Needs Work" count={needsWorkCount} color="#EF4444" bg="#450A0A"
          active={filter === 'needs_work'} onClick={() => setFilter(f => f === 'needs_work' ? 'all' : 'needs_work')} />
        <StatPill label="Improving"  count={improvingCount}  color="#F59E0B" bg="#451A03"
          active={filter === 'improving'} onClick={() => setFilter(f => f === 'improving' ? 'all' : 'improving')} />
        <StatPill label="Mastered"   count={masteredCount}   color="#10B981" bg="#022C22"
          active={filter === 'mastered'} onClick={() => setFilter(f => f === 'mastered' ? 'all' : 'mastered')} />
      </div>

      {/* ── Filter Label ── */}
      {filter !== 'all' && (
        <div style={styles.filterBar}>
          Showing: <strong>{filter.replace('_', ' ')}</strong>
          <button style={styles.clearFilter} onClick={() => setFilter('all')}>✕ Clear</button>
        </div>
      )}

      {/* ── Topic List ── */}
      <div style={styles.topicList}>
        {sortedTopics.map(topic => (
          <TopicCard
            key={topic.topic_id}
            topic={topic}
            courseId={course.id}
            expanded={expandedTopic === topic.topic_id}
            onToggle={() => setExpandedTopic(id => id === topic.topic_id ? null : topic.topic_id)}
            onStudy={() => onStudyTopic?.(course, topic)}
          />
        ))}

        {sortedTopics.length === 0 && (
          <div style={styles.emptyFilter}>
            No topics match this filter.
          </div>
        )}
      </div>

      {/* ── Add Topic ── */}
      <div style={styles.addTopicSection}>
        {showAddTopic ? (
          <div style={styles.addTopicForm}>
            <input
              style={styles.addTopicInput}
              placeholder="Topic name (e.g. Dijkstra's Algorithm)"
              value={newTopicName}
              onChange={e => setNewTopicName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddTopic()}
              autoFocus
            />
            <button style={styles.addTopicConfirm} onClick={handleAddTopic}>Add</button>
            <button style={styles.addTopicCancel} onClick={() => setShowAddTopic(false)}>Cancel</button>
          </div>
        ) : (
          <button style={styles.addTopicBtn} onClick={() => setShowAddTopic(true)}>
            + Add Topic
          </button>
        )}
      </div>

    </div>
  );
}

// ─────────────────────────────────────────────
// TOPIC CARD (expandable)
// ─────────────────────────────────────────────

function TopicCard({ topic, courseId, expanded, onToggle, onStudy }) {
  const level = getMasteryLevel(topic.mastery_percentage || 0);
  const dueToday = topic.next_review_date && topic.next_review_date <= new Date().toISOString().split('T')[0];
  const revision = topic.mastery_percentage
    ? scheduleRevision(topic.mastery_percentage)
    : null;

  return (
    <div style={{
      ...styles.topicCard,
      borderColor: expanded ? level.color + '55' : '#2D3148',
    }}>

      {/* ── Card Top Row ── */}
      <div style={styles.topicCardHeader} onClick={onToggle}>
        <div style={styles.topicLeft}>
          <span style={styles.topicStatusEmoji}>{level.emoji}</span>
          <div>
            <div style={styles.topicName}>
              {topic.name}
              {dueToday && <span style={styles.duePill}>📅 Due</span>}
            </div>
            <div style={{ ...styles.topicStatus, color: level.color }}>{level.label}</div>
          </div>
        </div>

        <div style={styles.topicRight}>
          <span style={{ ...styles.masteryPercent, color: level.color }}>
            {topic.mastery_percentage || 0}%
          </span>
          <span style={styles.expandIcon}>{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* ── Mastery Bar ── */}
      <div style={styles.barBg}>
        <div style={{
          ...styles.barFill,
          width: `${topic.mastery_percentage || 0}%`,
          background: level.color,
        }} />
      </div>

      {/* ── Expanded Detail ── */}
      {expanded && (
        <div style={styles.topicDetail}>

          <div style={styles.detailStats}>
            <DetailStat label="Questions Attempted" value={topic.questions_attempted || 0} />
            <DetailStat
              label="Accuracy"
              value={topic.questions_attempted
                ? `${Math.round(((topic.questions_correct || 0) / topic.questions_attempted) * 100)}%`
                : '—'}
            />
            <DetailStat
              label="Last Studied"
              value={topic.last_studied_at
                ? formatRelativeDate(topic.last_studied_at)
                : 'Never'}
            />
            <DetailStat
              label="Next Review"
              value={topic.next_review_date || 'Not scheduled'}
              highlight={dueToday}
            />
          </div>

          {/* Score history sparkline (text) */}
          {(topic.score_history || []).length > 1 && (
            <div style={styles.historyRow}>
              <span style={styles.historyLabel}>Recent scores:</span>
              {topic.score_history.slice(-5).map((s, i) => {
                const l = getMasteryLevel(s.score);
                return (
                  <span key={i} style={{ ...styles.historyPill, background: l.bg, color: l.color }}>
                    {s.score}%
                  </span>
                );
              })}
            </div>
          )}

          {/* Revision schedule */}
          {revision && (
            <div style={styles.revisionSchedule}>
              <span style={styles.revisionLabel}>Revision schedule:</span>
              {revision.full_schedule.slice(0, 3).map((s, i) => (
                <span key={i} style={styles.revisionChip}>
                  {s.date ? `Session ${s.session}: ${s.date}` : s.label}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div style={styles.topicActions}>
            <button style={styles.studyBtn} onClick={onStudy}>
              📚 Study This Topic
            </button>
            <button style={{ ...styles.studyBtn, ...styles.practiceBtn }} onClick={onStudy}>
              🎯 Practice Questions
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// OVERALL MASTERY RING (circular progress)
// ─────────────────────────────────────────────

function OverallMasteryRing({ percentage }) {
  const level = getMasteryLevel(percentage);
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div style={styles.ring}>
      <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="45" cy="45" r={r} fill="none" stroke="#2D3148" strokeWidth="7" />
        <circle
          cx="45" cy="45" r={r} fill="none"
          stroke={level.color} strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={styles.ringLabel}>
        <span style={{ ...styles.ringPercent, color: level.color }}>{percentage}%</span>
        <span style={styles.ringText}>Overall</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// HELPER COMPONENTS
// ─────────────────────────────────────────────

function StatPill({ label, count, color, bg, active, onClick }) {
  return (
    <button
      style={{
        ...styles.statPill,
        background: active ? bg : '#1A1C2A',
        border: `1px solid ${active ? color : '#2D3148'}`,
        color: active ? color : '#9CA3AF',
      }}
      onClick={onClick}
    >
      <span style={styles.statPillCount}>{count}</span>
      <span>{label}</span>
    </button>
  );
}

function DetailStat({ label, value, highlight }) {
  return (
    <div style={styles.detailStat}>
      <span style={styles.detailStatLabel}>{label}</span>
      <span style={{ ...styles.detailStatValue, color: highlight ? '#F59E0B' : '#E5E7EB' }}>
        {value}
      </span>
    </div>
  );
}

function formatRelativeDate(dateString) {
  const days = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7)  return `${days} days ago`;
  return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: 800, margin: '0 auto', padding: '28px 20px',
    fontFamily: "'DM Sans', sans-serif", color: '#E5E7EB',
    minHeight: '100vh', background: '#0F1117',
  },
  header: {
    display: 'flex', alignItems: 'flex-start',
    gap: 16, marginBottom: 24, flexWrap: 'wrap',
  },
  backBtn: {
    background: 'transparent', border: '1px solid #2D3148',
    color: '#9CA3AF', borderRadius: 8, padding: '8px 14px',
    fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap',
    alignSelf: 'flex-start',
  },
  headerContent: { flex: 1 },
  courseCode: {
    fontSize: 11, fontWeight: 700, color: '#6366F1',
    textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 4,
  },
  courseName: {
    fontSize: 24, fontWeight: 700, color: '#F9FAFB',
    margin: '0 0 4px', letterSpacing: '-0.5px',
  },
  courseMeta: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  ring: { position: 'relative', flexShrink: 0 },
  ringLabel: {
    position: 'absolute', inset: 0, display: 'flex',
    flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
  },
  ringPercent: { fontSize: 16, fontWeight: 800, lineHeight: 1 },
  ringText: { fontSize: 10, color: '#6B7280', marginTop: 2 },
  statsRow: { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
  statPill: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '8px 14px', borderRadius: 20,
    fontSize: 13, fontWeight: 600, cursor: 'pointer',
    transition: 'all 0.2s',
  },
  statPillCount: { fontWeight: 800, fontSize: 16 },
  filterBar: {
    fontSize: 13, color: '#9CA3AF', marginBottom: 14,
    display: 'flex', alignItems: 'center', gap: 8,
  },
  clearFilter: {
    background: 'transparent', border: 'none',
    color: '#EF4444', fontSize: 12, cursor: 'pointer', fontWeight: 600,
  },
  topicList: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  topicCard: {
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 14, overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  topicCardHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 18px 10px', cursor: 'pointer',
  },
  topicLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  topicStatusEmoji: { fontSize: 18, flexShrink: 0 },
  topicName: { fontSize: 15, fontWeight: 600, color: '#F9FAFB', display: 'flex', alignItems: 'center', gap: 8 },
  duePill: {
    background: '#451A03', color: '#F59E0B',
    fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
  },
  topicStatus: { fontSize: 12, fontWeight: 600, marginTop: 2 },
  topicRight: { display: 'flex', alignItems: 'center', gap: 10 },
  masteryPercent: { fontSize: 18, fontWeight: 800 },
  expandIcon: { fontSize: 10, color: '#6B7280' },
  barBg: {
    height: 4, background: '#2D3148',
    margin: '0 18px 14px',
  },
  barFill: { height: '100%', transition: 'width 0.8s ease' },
  topicDetail: {
    borderTop: '1px solid #2D3148',
    padding: '16px 18px',
    background: '#0F1117',
  },
  detailStats: {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12, marginBottom: 14,
  },
  detailStat: { display: 'flex', flexDirection: 'column', gap: 2 },
  detailStatLabel: { fontSize: 11, color: '#6B7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
  detailStatValue: { fontSize: 15, fontWeight: 700 },
  historyRow: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  historyLabel: { fontSize: 12, color: '#6B7280', fontWeight: 600 },
  historyPill: {
    padding: '3px 8px', borderRadius: 6,
    fontSize: 12, fontWeight: 700,
  },
  revisionSchedule: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  revisionLabel: { fontSize: 12, color: '#6B7280', fontWeight: 600 },
  revisionChip: {
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 6, padding: '4px 10px', fontSize: 12, color: '#9CA3AF',
  },
  topicActions: { display: 'flex', gap: 10 },
  studyBtn: {
    flex: 1, padding: '10px', background: '#10B981',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 13, fontWeight: 700, cursor: 'pointer',
  },
  practiceBtn: {
    background: 'transparent',
    border: '1px solid #2D3148',
    color: '#E5E7EB',
  },
  emptyFilter: {
    textAlign: 'center', padding: '40px 20px',
    color: '#6B7280', fontSize: 14,
  },
  addTopicSection: { marginTop: 8 },
  addTopicBtn: {
    width: '100%', padding: '12px',
    background: 'transparent', border: '1px dashed #2D3148',
    borderRadius: 12, color: '#6B7280',
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
    transition: 'all 0.2s',
  },
  addTopicForm: { display: 'flex', gap: 8 },
  addTopicInput: {
    flex: 1, padding: '10px 14px',
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 10, color: '#E5E7EB',
    fontSize: 14, outline: 'none',
  },
  addTopicConfirm: {
    padding: '10px 18px', background: '#10B981',
    color: '#fff', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
  addTopicCancel: {
    padding: '10px 18px', background: 'transparent',
    border: '1px solid #2D3148', color: '#9CA3AF',
    borderRadius: 10, fontSize: 14, cursor: 'pointer',
  },
};
