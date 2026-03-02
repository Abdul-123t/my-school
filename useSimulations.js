/**
 * useSimulations — Simulation result storage and mistake review
 */

import { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, addDoc, onSnapshot,
  query, where, orderBy, limit, serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { buildMistakeReviewSession } from '../lib/masteryEngine';

// ─────────────────────────────────────────────
// SAVE A SIMULATION RESULT
// ─────────────────────────────────────────────

export function useSaveSimulation() {
  const [loading, setLoading] = useState(false);

  const saveSimulation = useCallback(async (userId, simulationData) => {
    setLoading(true);
    try {
      /**
       * simulationData shape:
       * {
       *   course_id, course_code, course_name,
       *   topic (optional),
       *   score: 0-100,
       *   questions: [{ id, question, correct_answer, user_answer, correct: bool, topic, explanation }],
       *   total_questions, correct_count,
       *   time_taken_seconds, time_limit_seconds,
       *   difficulty: 'easy' | 'medium' | 'hard',
       *   type: 'mcq' | 'theory' | 'mixed',
       * }
       */
      const record = {
        user_id: userId,
        ...simulationData,
        date: new Date().toISOString(),
        created_at: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'simulations'), record);
      setLoading(false);
      return docRef.id;
    } catch (err) {
      console.error('saveSimulation error:', err);
      setLoading(false);
      return null;
    }
  }, []);

  return { saveSimulation, loading };
}

// ─────────────────────────────────────────────
// FETCH RECENT SIMULATIONS (real-time)
// ─────────────────────────────────────────────

export function useSimulations(userId, limitCount = 10) {
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'simulations'),
      where('user_id', '==', userId),
      orderBy('created_at', 'desc'),
      limit(limitCount)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSimulations(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId, limitCount]);

  return { simulations, loading };
}

// ─────────────────────────────────────────────
// BUILD MISTAKE REVIEW SESSION
// ─────────────────────────────────────────────

export function useMistakeReview(userId) {
  const { simulations, loading } = useSimulations(userId, 5);
  const [reviewSession, setReviewSession] = useState(null);
  const [shouldShowPrompt, setShouldShowPrompt] = useState(false);

  useEffect(() => {
    if (loading || simulations.length < 3) return;

    const session = buildMistakeReviewSession(simulations, 3);
    if (session && session.total_questions > 0) {
      setReviewSession(session);
      // Show prompt if user hasn't reviewed in the last 3 sessions
      const lastReviewed = localStorage.getItem(`mistake_review_${userId}`);
      const reviewCount = parseInt(localStorage.getItem(`sim_count_${userId}`) || '0');

      if (!lastReviewed || reviewCount - parseInt(lastReviewed) >= 3) {
        setShouldShowPrompt(true);
      }
    }
  }, [simulations, loading, userId]);

  const dismissPrompt = useCallback(() => {
    setShouldShowPrompt(false);
    localStorage.setItem(
      `mistake_review_${userId}`,
      localStorage.getItem(`sim_count_${userId}`) || '0'
    );
  }, [userId]);

  return { reviewSession, shouldShowPrompt, dismissPrompt, loading };
}
