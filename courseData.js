/**
 * Nigerian University Course Data
 * Pre-built course codes and topics for major departments.
 * Users can also add custom courses.
 */

export const DEPARTMENTS = {
  computer_science: {
    label: 'Computer Science',
    faculty: 'Science / Engineering',
    courses: [
      {
        code: 'CSC 101', name: 'Introduction to Computing',
        topics: ['History of Computing', 'Number Systems', 'Basic Programming Concepts', 'Hardware & Software']
      },
      {
        code: 'CSC 201', name: 'Data Structures',
        topics: ['Arrays & Linked Lists', 'Stacks & Queues', 'Trees', 'Graphs', 'Hash Tables']
      },
      {
        code: 'CSC 301', name: 'Algorithms & Complexity',
        topics: ['Sorting Algorithms', 'Searching Algorithms', 'Dynamic Programming', 'Graph Algorithms', 'Big O Notation']
      },
      {
        code: 'CSC 305', name: 'Operating Systems',
        topics: ['Process Management', 'Memory Management', 'File Systems', 'Deadlocks', 'Scheduling']
      },
      {
        code: 'CSC 401', name: 'Database Management Systems',
        topics: ['Relational Model', 'SQL', 'Normalisation', 'Transactions', 'Indexing']
      },
      {
        code: 'CSC 405', name: 'Software Engineering',
        topics: ['SDLC', 'Requirements Engineering', 'Design Patterns', 'Testing', 'Agile Methods']
      },
    ]
  },

  electrical_engineering: {
    label: 'Electrical Engineering',
    faculty: 'Engineering',
    courses: [
      {
        code: 'EEE 201', name: 'Circuit Theory I',
        topics: ['KVL & KCL', 'Thevenin & Norton', 'AC & DC Circuits', 'Phasors', 'Power Factor']
      },
      {
        code: 'EEE 301', name: 'Electromagnetic Fields',
        topics: ["Maxwell's Equations", 'Electric Fields', 'Magnetic Fields', 'Wave Propagation', 'Boundary Conditions']
      },
      {
        code: 'EEE 305', name: 'Digital Electronics',
        topics: ['Boolean Algebra', 'Logic Gates', 'Combinational Circuits', 'Sequential Circuits', 'ADC & DAC']
      },
      {
        code: 'EEE 401', name: 'Power Systems',
        topics: ['Generation', 'Transmission', 'Distribution', 'Load Flow', 'Fault Analysis']
      },
      {
        code: 'EEE 405', name: 'Control Systems',
        topics: ['Transfer Functions', 'Block Diagrams', 'Root Locus', 'Bode Plots', 'PID Controllers']
      },
    ]
  },

  mechanical_engineering: {
    label: 'Mechanical Engineering',
    faculty: 'Engineering',
    courses: [
      {
        code: 'MEE 201', name: 'Engineering Mechanics',
        topics: ['Statics', 'Dynamics', 'Free Body Diagrams', 'Friction', 'Moments of Inertia']
      },
      {
        code: 'MEE 301', name: 'Thermodynamics I',
        topics: ['Laws of Thermodynamics', 'Heat Engines', 'Entropy', 'Carnot Cycle', 'Gas Laws']
      },
      {
        code: 'MEE 304', name: 'Fluid Mechanics',
        topics: ['Fluid Properties', 'Bernoulli Equation', 'Pipe Flow', 'Turbines & Pumps', 'Boundary Layer']
      },
      {
        code: 'MEE 401', name: 'Heat Transfer',
        topics: ['Conduction', 'Convection', 'Radiation', 'Heat Exchangers', 'Fins']
      },
    ]
  },

  accounting: {
    label: 'Accounting',
    faculty: 'Social & Management Sciences',
    courses: [
      {
        code: 'ACC 101', name: 'Principles of Accounting',
        topics: ['Accounting Concepts', 'Journal Entries', 'Ledger Accounts', 'Trial Balance', 'Financial Statements']
      },
      {
        code: 'ACC 201', name: 'Financial Accounting',
        topics: ['Income Statement', 'Balance Sheet', 'Cash Flow Statement', 'Depreciation', 'Bank Reconciliation']
      },
      {
        code: 'ACC 301', name: 'Cost Accounting',
        topics: ['Job Costing', 'Process Costing', 'Marginal Costing', 'Variance Analysis', 'Budgeting']
      },
      {
        code: 'ACC 305', name: 'Auditing & Assurance',
        topics: ['Audit Planning', 'Internal Controls', 'Evidence', 'Audit Report', 'ISA Standards']
      },
      {
        code: 'ACC 401', name: 'Advanced Financial Accounting',
        topics: ['Consolidation', 'Foreign Currency', 'Leases', 'Deferred Tax', 'IFRS']
      },
    ]
  },

  law: {
    label: 'Law',
    faculty: 'Law',
    courses: [
      {
        code: 'LAW 101', name: 'Legal Method',
        topics: ['Sources of Nigerian Law', 'Court Hierarchy', 'Legal Reasoning', 'Statutory Interpretation', 'Case Analysis']
      },
      {
        code: 'LAW 201', name: 'Law of Contract',
        topics: ['Offer & Acceptance', 'Consideration', 'Capacity', 'Breach', 'Remedies']
      },
      {
        code: 'LAW 205', name: 'Constitutional Law',
        topics: ['Nigerian Constitution 1999', 'Fundamental Rights', 'Separation of Powers', 'Federalism', 'Judicial Review']
      },
      {
        code: 'LAW 301', name: 'Criminal Law',
        topics: ['Criminal Code vs Penal Code', 'Elements of Crime', 'Defences', 'Specific Offences', 'Sentencing']
      },
      {
        code: 'LAW 305', name: 'Land Law',
        topics: ['Land Use Act', 'Customary Tenure', 'Statutory Right of Occupancy', 'Mortgages', 'Easements']
      },
    ]
  },

  medicine: {
    label: 'Medicine & Surgery',
    faculty: 'Medicine',
    courses: [
      {
        code: 'MED 201', name: 'Anatomy',
        topics: ['Gross Anatomy', 'Neuroanatomy', 'Embryology', 'Histology', 'Surface Anatomy']
      },
      {
        code: 'MED 205', name: 'Physiology',
        topics: ['Cardiovascular System', 'Respiratory System', 'Renal Physiology', 'Neuroscience', 'Endocrinology']
      },
      {
        code: 'MED 301', name: 'Pathology',
        topics: ['Cell Injury', 'Inflammation', 'Neoplasia', 'Haematology', 'Systemic Pathology']
      },
      {
        code: 'MED 401', name: 'Medicine & Therapeutics',
        topics: ['Cardiovascular Diseases', 'Respiratory Diseases', 'GI Disorders', 'Neurological Disorders', 'Endocrine Disorders']
      },
    ]
  },

  economics: {
    label: 'Economics',
    faculty: 'Social Sciences',
    courses: [
      {
        code: 'ECO 101', name: 'Principles of Economics',
        topics: ['Demand & Supply', 'Elasticity', 'Market Structures', 'National Income', 'Monetary Policy']
      },
      {
        code: 'ECO 201', name: 'Microeconomics',
        topics: ['Consumer Theory', 'Production Theory', 'Cost Theory', 'Market Equilibrium', 'Welfare Economics']
      },
      {
        code: 'ECO 205', name: 'Macroeconomics',
        topics: ['GDP & Growth', 'Inflation', 'Unemployment', 'Fiscal Policy', 'CBN & Monetary Policy']
      },
      {
        code: 'ECO 301', name: 'Development Economics',
        topics: ['Nigerian Economic History', 'Poverty & Inequality', 'Trade Policy', 'Industrialisation', 'Aid & Debt']
      },
    ]
  },
};

/**
 * Get all faculty options for dropdowns
 */
export const FACULTIES = [
  'Engineering',
  'Science',
  'Social & Management Sciences',
  'Social Sciences',
  'Law',
  'Medicine',
  'Arts & Humanities',
  'Education',
  'Agriculture',
  'Pharmacy',
  'Environmental Sciences',
];

/**
 * Get courses for a specific department
 */
export function getCoursesForDepartment(departmentKey) {
  return DEPARTMENTS[departmentKey]?.courses || [];
}

/**
 * Find a course by code across all departments
 */
export function findCourseByCode(code) {
  for (const dept of Object.values(DEPARTMENTS)) {
    const course = dept.courses.find(c => c.code === code);
    if (course) return course;
  }
  return null;
}

/**
 * Get department options for a select dropdown
 */
export function getDepartmentOptions() {
  return Object.entries(DEPARTMENTS).map(([key, dept]) => ({
    value: key,
    label: dept.label,
    faculty: dept.faculty,
  }));
}
