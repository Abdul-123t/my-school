'use client';

import { useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import { getMasteryLevel } from '../../lib/masteryEngine';
import { getDueTopics } from '../../lib/masteryEngine';
import AddCourseModal from './AddCourseModal';

/**
 * CourseDashboard — Main course listing page
 * Shows all user courses with mastery bars, due review topics, and quick actions.
 * 
 * Usage:
 *   <CourseDashboard userId={user.uid} onSelectCourse={(course) => router.push(`/courses/${course.id}`)} />
 */
export default function CourseDashboard({ userId, onSelectCourse }) {
  const { courses, loading } = useCourses(userId);
  const [showAddModal, setShowAddModal] = useState(false);

  const dueTopics = getDueTopics(courses);

  if (loading) return <DashboardSkeleton />;

  return (
    <div style={styles.container}>

      {/* ── Header ── */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Courses</h1>
          <p style={styles.subtitle}>
            {courses.length} course{courses.length !== 1 ? 's' : ''} · {' '}
            {dueTopics.length > 0
              ? <span style={styles.dueBadge}>{dueTopics.length} topic{dueTopics.length > 1 ? 's' : ''} due for review</span>
              : 'All topics up to date ✓'}
          </p>
        </div>
        <button style={styles.addButton} onClick={() => setShowAddModal(true)}>
          + Add Course
        </button>
      </div>

      {/* ── Due for Review Alert ── */}
      {dueTopics.length > 0 && (
        <div style={styles.reviewAlert}>
          <span style={styles.reviewAlertIcon}>📅</span>
          <div>
            <strong>Topics due for revision today:</strong>{' '}
            {dueTopics.slice(0, 3).map(t => t.name).join(', ')}
            {dueTopics.length > 3 && ` +${dueTopics.length - 3} more`}
          </div>
          <button
            style={styles.reviewAlertButton}
            onClick={() => onSelectCourse?.({ reviewMode: true, dueTopics })}
          >
            Review Now →
          </button>
        </div>
      )}

      {/* ── Empty State ── */}
      {courses.length === 0 && (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📚</div>
          <h2 style={styles.emptyTitle}>No courses yet</h2>
          <p style={styles.emptyText}>
            Add your first course to start tracking mastery and building your study plan.
          </p>
          <button style={styles.addButton} onClick={() => setShowAddModal(true)}>
            + Add Your First Course
          </button>
        </div>
      )}

      {/* ── Course Grid ── */}
      <div style={styles.courseGrid}>
        {courses.map(course => (
          <CourseCard
            key={course.id}
            course={course}
            onClick={() => onSelectCourse?.(course)}
          />
        ))}
      </div>

      {/* ── Add Course Modal ── */}
      {showAddModal && (
        <AddCourseModal
          userId={userId}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// COURSE CARD
// ─────────────────────────────────────────────

function CourseCard({ course, onClick }) {
  const masteryLevel = getMasteryLevel(course.overall_mastery || 0);
  const topTopics = (course.topics || [])
    .sort((a, b) => (a.mastery_percentage || 0) - (b.mastery_percentage || 0))
    .slice(0, 4);

  return (
    <div style={styles.card} onClick={onClick} role="button" tabIndex={0}>

      {/* Card Header */}
      <div style={styles.cardHeader}>
        <div>
          <span style={styles.courseCode}>{course.course_code}</span>
          <h3 style={styles.courseName}>{course.course_name}</h3>
          <span style={styles.level}>{course.level} Level · {course.department?.replace(/_/g, ' ')}</span>
        </div>
        <div style={{ ...styles.masteryBadge, background: masteryLevel.bg, color: masteryLevel.color }}>
          {masteryLevel.emoji} {course.overall_mastery || 0}%
        </div>
      </div>

      {/* Overall Mastery Bar */}
      <div style={styles.masterBarContainer}>
        <div style={styles.masteryBarBg}>
          <div
            style={{
              ...styles.masteryBarFill,
              width: `${course.overall_mastery || 0}%`,
              background: masteryLevel.color,
            }}
          />
        </div>
        <span style={{ ...styles.masteryBarLabel, color: masteryLevel.color }}>
          {masteryLevel.label}
        </span>
      </div>

      {/* Topic Preview */}
      <div style={styles.topicList}>
        {topTopics.map(topic => {
          const tLevel = getMasteryLevel(topic.mastery_percentage || 0);
          return (
            <div key={topic.topic_id} style={styles.topicRow}>
              <span style={styles.topicName}>{topic.name}</span>
              <div style={styles.topicRight}>
                <MiniBar value={topic.mastery_percentage || 0} color={tLevel.color} />
                <span style={{ ...styles.topicPercent, color: tLevel.color }}>
                  {tLevel.emoji} {topic.mastery_percentage || 0}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Card Footer */}
      <div style={styles.cardFooter}>
        <span style={styles.footerStat}>
          {course.simulations_taken || 0} simulations
        </span>
        {course.exam_date && (
          <span style={styles.examDate}>
            📅 Exam: {new Date(course.exam_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </span>
        )}
        <span style={styles.openLink}>Open →</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MINI BAR (inside topic rows)
// ─────────────────────────────────────────────

function MiniBar({ value, color }) {
  return (
    <div style={styles.miniBarBg}>
      <div style={{ ...styles.miniBarFill, width: `${value}%`, background: color }} />
    </div>
  );
}

// ─────────────────────────────────────────────
// SKELETON LOADER
// ─────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={{ ...styles.skeleton, width: 160, height: 28 }} />
        <div style={{ ...styles.skeleton, width: 120, height: 40 }} />
      </div>
      <div style={styles.courseGrid}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ ...styles.card, cursor: 'default' }}>
            <div style={{ ...styles.skeleton, width: '60%', height: 18, marginBottom: 8 }} />
            <div style={{ ...styles.skeleton, width: '90%', height: 14, marginBottom: 16 }} />
            <div style={{ ...styles.skeleton, width: '100%', height: 8, marginBottom: 16, borderRadius: 4 }} />
            {[1, 2, 3].map(j => (
              <div key={j} style={{ ...styles.skeleton, width: '100%', height: 12, marginBottom: 8 }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const styles = {
  container: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '32px 20px',
    fontFamily: "'DM Sans', sans-serif",
    color: '#E5E7EB',
    minHeight: '100vh',
    background: '#0F1117',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 700,
    color: '#F9FAFB',
    margin: 0,
    marginBottom: 6,
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    margin: 0,
  },
  dueBadge: {
    color: '#F59E0B',
    fontWeight: 600,
  },
  addButton: {
    background: '#10B981',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'background 0.2s',
  },
  reviewAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: '#1C1E2A',
    border: '1px solid #F59E0B44',
    borderRadius: 12,
    padding: '14px 20px',
    marginBottom: 28,
    fontSize: 14,
    color: '#E5E7EB',
  },
  reviewAlertIcon: {
    fontSize: 20,
    flexShrink: 0,
  },
  reviewAlertButton: {
    marginLeft: 'auto',
    background: 'transparent',
    border: '1px solid #F59E0B',
    color: '#F59E0B',
    borderRadius: 8,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 20px',
    color: '#6B7280',
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: 700, color: '#D1D5DB', marginBottom: 8 },
  emptyText: { fontSize: 15, marginBottom: 24, maxWidth: 340, margin: '0 auto 24px' },
  courseGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 20,
  },
  card: {
    background: '#1A1C2A',
    border: '1px solid #2D3148',
    borderRadius: 16,
    padding: '22px',
    cursor: 'pointer',
    transition: 'border-color 0.2s, transform 0.1s',
    userSelect: 'none',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  courseCode: {
    fontSize: 11,
    fontWeight: 700,
    color: '#6366F1',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    display: 'block',
    marginBottom: 4,
  },
  courseName: {
    fontSize: 16,
    fontWeight: 700,
    color: '#F9FAFB',
    margin: '0 0 4px',
    lineHeight: 1.3,
  },
  level: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  masteryBadge: {
    padding: '6px 12px',
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  masterBarContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  masteryBarBg: {
    flex: 1,
    height: 6,
    background: '#2D3148',
    borderRadius: 99,
    overflow: 'hidden',
  },
  masteryBarFill: {
    height: '100%',
    borderRadius: 99,
    transition: 'width 0.6s ease',
  },
  masteryBarLabel: {
    fontSize: 12,
    fontWeight: 600,
    minWidth: 70,
    textAlign: 'right',
  },
  topicList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 18,
  },
  topicRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  topicName: {
    fontSize: 13,
    color: '#D1D5DB',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  topicRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  topicPercent: {
    fontSize: 12,
    fontWeight: 600,
    minWidth: 52,
    textAlign: 'right',
  },
  miniBarBg: {
    width: 60,
    height: 4,
    background: '#2D3148',
    borderRadius: 99,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 99,
    transition: 'width 0.5s ease',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTop: '1px solid #2D3148',
    fontSize: 12,
    color: '#6B7280',
  },
  footerStat: { color: '#6B7280' },
  examDate: { color: '#F59E0B', fontWeight: 600 },
  openLink: { color: '#6366F1', fontWeight: 600, cursor: 'pointer' },
  skeleton: {
    background: '#2D3148',
    borderRadius: 6,
    animation: 'pulse 1.5s infinite ease-in-out',
  },
};
