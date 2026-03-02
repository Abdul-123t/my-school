# EduNaija — Firestore Database Schema
# ======================================
# Copy this structure into your Firebase Console → Firestore Database

# ──────────────────────────────────────────────────────────
# COLLECTION: courses
# One document per course per user
# ──────────────────────────────────────────────────────────

courses/{auto_id}
  user_id:              string   # Firebase Auth UID
  course_code:          string   # e.g. "CSC 301"
  course_name:          string   # e.g. "Algorithms & Data Structures"
  department:           string   # e.g. "computer_science"
  faculty:              string   # e.g. "Engineering"
  level:                string   # e.g. "300"
  exam_date:            string?  # ISO date "2024-03-20" or null
  overall_mastery:      number   # 0-100, calculated from topics
  simulations_taken:    number   # count
  last_simulation_score: number? # 0-100 or null
  created_at:           timestamp
  updated_at:           timestamp
  
  topics: Array<{
    topic_id:             string   # unique within course
    name:                 string   # e.g. "Sorting Algorithms"
    mastery_percentage:   number   # 0-100
    status:               string   # not_started | needs_work | improving | mastered | expert
    questions_attempted:  number
    questions_correct:    number
    last_studied_at:      string?  # ISO datetime or null
    next_review_date:     string?  # ISO date "2024-01-18" or null
    score_history: Array<{
      score:  number   # 0-100
      date:   string   # ISO datetime
    }>
  }>


# ──────────────────────────────────────────────────────────
# COLLECTION: simulations
# One document per completed simulation attempt
# ──────────────────────────────────────────────────────────

simulations/{auto_id}
  user_id:              string
  course_id:            string   # ref to courses/{id}
  course_code:          string   # denormalized for easy querying
  course_name:          string
  topic:                string?  # specific topic or null for full course
  score:                number   # 0-100
  total_questions:      number
  correct_count:        number
  time_taken_seconds:   number
  time_limit_seconds:   number
  difficulty:           string   # easy | medium | hard
  type:                 string   # mcq | theory | mixed
  date:                 string   # ISO datetime
  created_at:           timestamp
  
  questions: Array<{
    id:             string
    question:       string
    options:        Array<string>?  # MCQ options or null for theory
    correct_answer: string
    user_answer:    string
    correct:        boolean
    topic:          string
    explanation:    string
  }>


# ──────────────────────────────────────────────────────────
# COLLECTION: users
# Extended user profile (supplements Firebase Auth)
# ──────────────────────────────────────────────────────────

users/{firebase_auth_uid}
  display_name:         string
  email:                string
  academic_mode:        string   # secondary | university | polytechnic | college_of_education
  institution_type:     string
  institution_name:     string?
  faculty:              string?
  department:           string?
  level:                string?
  country:              string   # default "Nigeria"
  
  # Performance summary (denormalized for dashboard speed)
  total_questions_attempted:  number
  total_simulations:          number
  average_score:              number
  streak_days:                number
  last_active_date:           string   # ISO date
  study_hours_logged:         number
  
  # Subscription
  subscription_tier:    string   # free | basic | pro_academic
  subscription_expires: string?  # ISO date or null
  
  # Preferences
  preferred_explanation_depth: string  # quick | exam_mode | deep_dive
  
  created_at:           timestamp
  updated_at:           timestamp


# ──────────────────────────────────────────────────────────
# FIRESTORE SECURITY RULES
# ──────────────────────────────────────────────────────────
# Paste into Firebase Console → Firestore → Rules

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can only read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Courses: users can only access their own
    match /courses/{courseId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.user_id;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.user_id;
    }

    // Simulations: users can only access their own
    match /simulations/{simId} {
      allow read, write: if request.auth != null
        && request.auth.uid == resource.data.user_id;
      allow create: if request.auth != null
        && request.auth.uid == request.resource.data.user_id;
    }
  }
}


# ──────────────────────────────────────────────────────────
# FIRESTORE INDEXES
# Create these in Firebase Console → Firestore → Indexes
# (or add to firestore.indexes.json)
# ──────────────────────────────────────────────────────────

{
  "indexes": [
    {
      "collectionGroup": "courses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "user_id", "order": "ASCENDING" },
        { "fieldPath": "updated_at", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "simulations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "user_id", "order": "ASCENDING" },
        { "fieldPath": "created_at", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "simulations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "user_id", "order": "ASCENDING" },
        { "fieldPath": "course_id", "order": "ASCENDING" },
        { "fieldPath": "created_at", "order": "DESCENDING" }
      ]
    }
  ]
}


# ──────────────────────────────────────────────────────────
# .env.local — Add to your Next.js project root
# ──────────────────────────────────────────────────────────

NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Also needed for AI features:
ANTHROPIC_API_KEY=your_anthropic_key_here
