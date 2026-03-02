/**
 * useCourses — Firebase hooks for Course-Based Structure
 * Handles all Firestore reads, writes, and real-time listeners
 */

import { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, where, serverTimestamp, arrayUnion
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { calculateMastery, scheduleRevision, calculateCourseMastery } from '../lib/masteryEngine';

// ─────────────────────────────────────────────
// FETCH ALL COURSES FOR A USER (real-time)
// ─────────────────────────────────────────────

export function useCourses(userId) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'courses'),
      where('user_id', '==', userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Sort: most recently active first
      data.sort((a, b) => {
        const aTime = a.updated_at?.toMillis?.() || 0;
        const bTime = b.updated_at?.toMillis?.() || 0;
        return bTime - aTime;
      });

      setCourses(data);
      setLoading(false);
    }, (err) => {
      console.error('useCourses error:', err);
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  return { courses, loading, error };
}

// ─────────────────────────────────────────────
// ADD A NEW COURSE
// ─────────────────────────────────────────────

export function useAddCourse() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addCourse = useCallback(async (userId, courseData) => {
    setLoading(true);
    setError(null);

    try {
      // Build initial topic objects with zero mastery
      const topics = (courseData.topics || []).map(topicName => ({
        topic_id: `${courseData.course_code}_${topicName.replace(/\s+/g, '_').toLowerCase()}`,
        name: topicName,
        mastery_percentage: 0,
        status: 'not_started',
        questions_attempted: 0,
        questions_correct: 0,
        last_studied_at: null,
        next_review_date: null,
        score_history: [],
      }));

      const course = {
        user_id: userId,
        course_code: courseData.course_code,
        course_name: courseData.course_name,
        department: courseData.department,
        faculty: courseData.faculty,
        level: courseData.level,
        exam_date: courseData.exam_date || null,
        topics,
        overall_mastery: 0,
        simulations_taken: 0,
        last_simulation_score: null,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'courses'), course);
      setLoading(false);
      return docRef.id;
    } catch (err) {
      console.error('addCourse error:', err);
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, []);

  return { addCourse, loading, error };
}

// ─────────────────────────────────────────────
// DELETE A COURSE
// ─────────────────────────────────────────────

export function useDeleteCourse() {
  const deleteCourse = useCallback(async (courseId) => {
    try {
      await deleteDoc(doc(db, 'courses', courseId));
      return true;
    } catch (err) {
      console.error('deleteCourse error:', err);
      return false;
    }
  }, []);

  return { deleteCourse };
}

// ─────────────────────────────────────────────
// UPDATE TOPIC MASTERY after a simulation
// ─────────────────────────────────────────────

export function useUpdateTopicMastery() {
  const [loading, setLoading] = useState(false);

  /**
   * Call this after a quiz/simulation is completed for a specific topic
   * @param {string} courseId - Firestore course document ID
   * @param {string} topicId - topic_id within the course's topics array
   * @param {number} questionsAttempted
   * @param {number} questionsCorrect
   */
  const updateTopicMastery = useCallback(async (courseId, topicId, questionsAttempted, questionsCorrect) => {
    setLoading(true);

    try {
      const courseRef = doc(db, 'courses', courseId);
      
      // We need to read the current course to update the specific topic
      const { getDoc } = await import('firebase/firestore');
      const courseSnap = await getDoc(courseRef);

      if (!courseSnap.exists()) throw new Error('Course not found');

      const courseData = courseSnap.data();
      const topics = courseData.topics || [];
      const topicIndex = topics.findIndex(t => t.topic_id === topicId);

      if (topicIndex === -1) throw new Error('Topic not found');

      const topic = topics[topicIndex];

      // Accumulate stats
      const newAttempted = (topic.questions_attempted || 0) + questionsAttempted;
      const newCorrect   = (topic.questions_correct   || 0) + questionsCorrect;
      const sessionScore = Math.round((questionsCorrect / questionsAttempted) * 100);

      // Update score history (keep last 5)
      const scoreHistory = [
        ...(topic.score_history || []).slice(-4),
        { score: sessionScore, date: new Date().toISOString() }
      ];

      // Calculate new mastery
      const updatedTopicData = {
        ...topic,
        questions_attempted: newAttempted,
        questions_correct: newCorrect,
        last_studied_at: new Date().toISOString(),
        score_history: scoreHistory,
      };

      const { percentage } = calculateMastery(updatedTopicData);
      const { next_review_date } = scheduleRevision(percentage);
      const level = (await import('../lib/masteryEngine')).getMasteryLevel(percentage);

      // Update the topic in the array
      topics[topicIndex] = {
        ...updatedTopicData,
        mastery_percentage: percentage,
        status: level.key,
        next_review_date,
      };

      // Recalculate course overall mastery
      const overallMastery = calculateCourseMastery(topics);

      await updateDoc(courseRef, {
        topics,
        overall_mastery: overallMastery,
        updated_at: serverTimestamp(),
      });

      setLoading(false);
      return { success: true, mastery: percentage, next_review_date };
    } catch (err) {
      console.error('updateTopicMastery error:', err);
      setLoading(false);
      return { success: false, error: err.message };
    }
  }, []);

  return { updateTopicMastery, loading };
}

// ─────────────────────────────────────────────
// ADD A CUSTOM TOPIC to an existing course
// ─────────────────────────────────────────────

export function useAddTopic() {
  const addTopic = useCallback(async (courseId, topicName) => {
    try {
      const courseRef = doc(db, 'courses', courseId);
      const newTopic = {
        topic_id: `custom_${topicName.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}`,
        name: topicName,
        mastery_percentage: 0,
        status: 'not_started',
        questions_attempted: 0,
        questions_correct: 0,
        last_studied_at: null,
        next_review_date: null,
        score_history: [],
      };

      await updateDoc(courseRef, {
        topics: arrayUnion(newTopic),
        updated_at: serverTimestamp(),
      });

      return true;
    } catch (err) {
      console.error('addTopic error:', err);
      return false;
    }
  }, []);

  return { addTopic };
}
