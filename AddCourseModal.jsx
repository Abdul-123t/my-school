'use client';

import { useState } from 'react';
import { useAddCourse } from '../../hooks/useCourses';
import { getDepartmentOptions, getCoursesForDepartment, FACULTIES } from '../../lib/courseData';

/**
 * AddCourseModal — Slide-up modal to add a new course
 * Supports pre-built Nigerian department courses + fully custom courses.
 * 
 * Usage:
 *   <AddCourseModal userId={user.uid} onClose={() => setShow(false)} onSuccess={() => setShow(false)} />
 */
export default function AddCourseModal({ userId, onClose, onSuccess }) {
  const { addCourse, loading } = useAddCourse();
  const departmentOptions = getDepartmentOptions();

  const [mode, setMode] = useState('preset');   // 'preset' | 'custom'
  const [step, setStep] = useState(1);           // 1: dept, 2: course, 3: details

  // Preset mode
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Custom mode
  const [customCode, setCustomCode] = useState('');
  const [customName, setCustomName] = useState('');
  const [customTopics, setCustomTopics] = useState('');
  const [customFaculty, setCustomFaculty] = useState('');
  const [customDept, setCustomDept] = useState('');

  // Shared
  const [level, setLevel] = useState('200');
  const [examDate, setExamDate] = useState('');

  const availableCourses = selectedDept ? getCoursesForDepartment(selectedDept) : [];

  const handlePresetSubmit = async () => {
    if (!selectedCourse) return;
    const deptData = departmentOptions.find(d => d.value === selectedDept);

    await addCourse(userId, {
      course_code: selectedCourse.code,
      course_name: selectedCourse.name,
      department: selectedDept,
      faculty: deptData?.faculty || '',
      level,
      exam_date: examDate || null,
      topics: selectedCourse.topics,
    });
    onSuccess?.();
  };

  const handleCustomSubmit = async () => {
    if (!customCode || !customName) return;
    const topics = customTopics
      .split('\n')
      .map(t => t.trim())
      .filter(Boolean);

    await addCourse(userId, {
      course_code: customCode.toUpperCase(),
      course_name: customName,
      department: customDept || 'custom',
      faculty: customFaculty || '',
      level,
      exam_date: examDate || null,
      topics: topics.length > 0 ? topics : ['General Topics'],
    });
    onSuccess?.();
  };

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>

        {/* Header */}
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Add a Course</h2>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Mode Toggle */}
        <div style={styles.modeToggle}>
          <button
            style={{ ...styles.modeBtn, ...(mode === 'preset' ? styles.modeBtnActive : {}) }}
            onClick={() => { setMode('preset'); setStep(1); }}
          >
            🏛 Nigerian Course Library
          </button>
          <button
            style={{ ...styles.modeBtn, ...(mode === 'custom' ? styles.modeBtnActive : {}) }}
            onClick={() => setMode('custom')}
          >
            ✏️ Custom Course
          </button>
        </div>

        {/* ── PRESET MODE ── */}
        {mode === 'preset' && (
          <div>
            {/* Step 1: Select Department */}
            {step >= 1 && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Department</label>
                <select
                  style={styles.select}
                  value={selectedDept}
                  onChange={e => { setSelectedDept(e.target.value); setSelectedCourse(null); setStep(2); }}
                >
                  <option value="">— Select your department —</option>
                  {departmentOptions.map(d => (
                    <option key={d.value} value={d.value}>{d.label} ({d.faculty})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Step 2: Select Course */}
            {step >= 2 && selectedDept && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Course</label>
                <div style={styles.courseOptions}>
                  {availableCourses.map(course => (
                    <div
                      key={course.code}
                      style={{
                        ...styles.courseOption,
                        ...(selectedCourse?.code === course.code ? styles.courseOptionSelected : {}),
                      }}
                      onClick={() => { setSelectedCourse(course); setStep(3); }}
                    >
                      <strong style={styles.courseOptionCode}>{course.code}</strong>
                      <span style={styles.courseOptionName}>{course.name}</span>
                      <span style={styles.courseOptionTopics}>{course.topics.length} topics</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Details */}
            {step >= 3 && selectedCourse && (
              <>
                <TopicsPreview topics={selectedCourse.topics} />
                <SharedDetails level={level} setLevel={setLevel} examDate={examDate} setExamDate={setExamDate} />
                <button
                  style={{ ...styles.submitBtn, opacity: loading ? 0.6 : 1 }}
                  onClick={handlePresetSubmit}
                  disabled={loading}
                >
                  {loading ? 'Adding Course...' : `Add ${selectedCourse.code} →`}
                </button>
              </>
            )}
          </div>
        )}

        {/* ── CUSTOM MODE ── */}
        {mode === 'custom' && (
          <div>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Course Code *</label>
                <input
                  style={styles.input}
                  placeholder="e.g. MTH 401"
                  value={customCode}
                  onChange={e => setCustomCode(e.target.value)}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Faculty</label>
                <select style={styles.select} value={customFaculty} onChange={e => setCustomFaculty(e.target.value)}>
                  <option value="">— Optional —</option>
                  {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Course Name *</label>
              <input
                style={styles.input}
                placeholder="e.g. Advanced Calculus"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Topics (one per line)</label>
              <textarea
                style={styles.textarea}
                placeholder={"Limits & Continuity\nDifferentiation\nIntegration Techniques\nDifferential Equations"}
                value={customTopics}
                onChange={e => setCustomTopics(e.target.value)}
                rows={5}
              />
              <span style={styles.hint}>Leave blank to add topics later</span>
            </div>

            <SharedDetails level={level} setLevel={setLevel} examDate={examDate} setExamDate={setExamDate} />

            <button
              style={{ ...styles.submitBtn, opacity: (loading || !customCode || !customName) ? 0.5 : 1 }}
              onClick={handleCustomSubmit}
              disabled={loading || !customCode || !customName}
            >
              {loading ? 'Adding Course...' : 'Add Course →'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────

function TopicsPreview({ topics }) {
  return (
    <div style={styles.topicsPreview}>
      <p style={styles.topicsPreviewLabel}>Topics that will be tracked:</p>
      <div style={styles.topicsTags}>
        {topics.map(t => (
          <span key={t} style={styles.topicTag}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function SharedDetails({ level, setLevel, examDate, setExamDate }) {
  return (
    <div style={styles.formRow}>
      <div style={styles.formGroup}>
        <label style={styles.label}>Current Level</label>
        <select style={styles.select} value={level} onChange={e => setLevel(e.target.value)}>
          {['100', '200', '300', '400', '500', '600'].map(l => (
            <option key={l} value={l}>{l} Level</option>
          ))}
        </select>
      </div>
      <div style={styles.formGroup}>
        <label style={styles.label}>Exam Date <span style={{ color: '#6B7280' }}>(optional)</span></label>
        <input
          type="date"
          style={styles.input}
          value={examDate}
          onChange={e => setExamDate(e.target.value)}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const styles = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 1000,
    background: 'rgba(0,0,0,0.75)',
    display: 'flex', alignItems: 'flex-end',
    backdropFilter: 'blur(4px)',
  },
  modal: {
    width: '100%', maxWidth: 600,
    margin: '0 auto',
    background: '#1A1C2A',
    borderRadius: '20px 20px 0 0',
    padding: '28px 24px 40px',
    maxHeight: '90vh',
    overflowY: 'auto',
    fontFamily: "'DM Sans', sans-serif",
    color: '#E5E7EB',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 22,
  },
  modalTitle: { fontSize: 22, fontWeight: 700, color: '#F9FAFB', margin: 0 },
  closeBtn: {
    background: 'transparent', border: 'none',
    color: '#6B7280', fontSize: 18, cursor: 'pointer',
  },
  modeToggle: {
    display: 'flex', gap: 8, marginBottom: 24,
    background: '#0F1117', borderRadius: 10, padding: 4,
  },
  modeBtn: {
    flex: 1, padding: '9px 12px',
    background: 'transparent', border: 'none',
    color: '#9CA3AF', fontSize: 13, fontWeight: 600,
    borderRadius: 8, cursor: 'pointer',
    transition: 'all 0.2s',
  },
  modeBtnActive: {
    background: '#2D3148', color: '#E5E7EB',
  },
  formGroup: { marginBottom: 18 },
  formRow: { display: 'flex', gap: 14 },
  label: {
    display: 'block', fontSize: 13, fontWeight: 600,
    color: '#9CA3AF', marginBottom: 6,
  },
  input: {
    width: '100%', padding: '10px 14px',
    background: '#0F1117', border: '1px solid #2D3148',
    borderRadius: 10, color: '#E5E7EB', fontSize: 14,
    boxSizing: 'border-box', outline: 'none',
  },
  select: {
    width: '100%', padding: '10px 14px',
    background: '#0F1117', border: '1px solid #2D3148',
    borderRadius: 10, color: '#E5E7EB', fontSize: 14,
    boxSizing: 'border-box', outline: 'none', cursor: 'pointer',
  },
  textarea: {
    width: '100%', padding: '10px 14px',
    background: '#0F1117', border: '1px solid #2D3148',
    borderRadius: 10, color: '#E5E7EB', fontSize: 14,
    boxSizing: 'border-box', outline: 'none', resize: 'vertical',
    fontFamily: 'inherit',
  },
  hint: { fontSize: 12, color: '#6B7280', marginTop: 4, display: 'block' },
  courseOptions: { display: 'flex', flexDirection: 'column', gap: 8 },
  courseOption: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 14px', background: '#0F1117',
    border: '1px solid #2D3148', borderRadius: 10,
    cursor: 'pointer', transition: 'border-color 0.15s',
  },
  courseOptionSelected: {
    borderColor: '#10B981', background: '#022C22',
  },
  courseOptionCode: {
    fontSize: 13, fontWeight: 700, color: '#6366F1',
    minWidth: 72,
  },
  courseOptionName: { fontSize: 14, color: '#E5E7EB', flex: 1 },
  courseOptionTopics: { fontSize: 12, color: '#6B7280' },
  topicsPreview: {
    background: '#0F1117', borderRadius: 10,
    padding: '12px 14px', marginBottom: 18,
  },
  topicsPreviewLabel: {
    fontSize: 12, fontWeight: 600, color: '#9CA3AF', margin: '0 0 10px',
  },
  topicsTags: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  topicTag: {
    background: '#1A1C2A', border: '1px solid #2D3148',
    borderRadius: 6, padding: '4px 10px',
    fontSize: 12, color: '#D1D5DB',
  },
  submitBtn: {
    width: '100%', padding: '14px',
    background: '#10B981', color: '#fff',
    border: 'none', borderRadius: 12,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
    marginTop: 8, transition: 'opacity 0.2s',
  },
};
