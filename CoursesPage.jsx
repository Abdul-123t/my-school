'use client';

/**
 * EduNaija — Courses Page
 * Wires together: CourseDashboard + TopicMasteryTracker + MistakeReviewMode
 * 
 * Drop this in: /app/courses/page.jsx  (or /pages/courses.jsx)
 * 
 * Replace `useAuth()` with your actual auth hook.
 * Replace `{ uid: 'demo-user-123' }` with your real user object.
 */

import { useState } from 'react';
import CourseDashboard     from '../components/courses/CourseDashboard';
import TopicMasteryTracker from '../components/mastery/TopicMasteryTracker';
import MistakeReviewMode   from '../components/mistakes/MistakeReviewMode';
import { useMistakeReview } from '../hooks/useSimulations';

// ── Replace with your auth hook ──────────────
const useAuth = () => ({ user: { uid: 'demo-user-123' } });
// ─────────────────────────────────────────────

export default function CoursesPage() {
  const { user }                   = useAuth();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showMistakeReview, setShowMistakeReview] = useState(false);

  const { reviewSession, shouldShowPrompt, dismissPrompt } = useMistakeReview(user?.uid);

  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0F1117', color: '#9CA3AF' }}>
        Please log in to access your courses.
      </div>
    );
  }

  return (
    <div style={{ background: '#0F1117', minHeight: '100vh' }}>

      {/* ── Navigation (replace with your nav) ── */}
      <nav style={navStyles}>
        <span style={navLogoStyle}>EduNaija</span>
        {reviewSession && (
          <button style={reviewNavBtn} onClick={() => setShowMistakeReview(true)}>
            🎯 Review Mistakes ({reviewSession.total_questions})
          </button>
        )}
      </nav>

      {/* ── Main Content ── */}
      {selectedCourse ? (
        <TopicMasteryTracker
          userId={user.uid}
          course={selectedCourse}
          onBack={() => setSelectedCourse(null)}
          onStudyTopic={(course, topic) => {
            // Navigate to your study/chat page
            console.log('Study:', course.course_code, '-', topic.name);
            // e.g. router.push(`/study?course=${course.id}&topic=${topic.topic_id}`)
          }}
        />
      ) : (
        <CourseDashboard
          userId={user.uid}
          onSelectCourse={(course) => {
            if (course.reviewMode) {
              setShowMistakeReview(true);
            } else {
              setSelectedCourse(course);
            }
          }}
        />
      )}

      {/* ── Mistake Review Modal ── */}
      {(showMistakeReview || shouldShowPrompt) && reviewSession && (
        <MistakeReviewMode
          reviewSession={reviewSession}
          onDismiss={() => {
            setShowMistakeReview(false);
            dismissPrompt();
          }}
          onComplete={(results) => {
            console.log('Review complete:', results);
            setShowMistakeReview(false);
            dismissPrompt();
            // Optionally: show a toast or update stats
          }}
        />
      )}

    </div>
  );
}

const navStyles = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: '16px 24px',
  borderBottom: '1px solid #1A1C2A',
  background: '#0F1117',
  position: 'sticky', top: 0, zIndex: 100,
};

const navLogoStyle = {
  fontSize: 18, fontWeight: 800, color: '#10B981',
  fontFamily: "'DM Sans', sans-serif",
};

const reviewNavBtn = {
  background: '#451A03', border: '1px solid #F59E0B44',
  color: '#F59E0B', borderRadius: 20,
  padding: '7px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer',
};
