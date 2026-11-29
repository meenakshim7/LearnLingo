export const ACADEMIC_LEVELS = [
  {
    id: 'primary',
    title: 'Primary School',
    grades: 'Grades 1 – 5',
    description: 'Story-like, toys, daily fruits & cartoons, simple words',
    badge: 'Beginner',
    color: '#10B981',
    bgColor: '#ECFDF5',
    icon: '🌱'
  },
  {
    id: 'middle_school',
    title: 'Middle School',
    grades: 'Grades 6 – 8',
    description: 'Intuitive concepts, kitchen science, cricket, bicycles, step-by-step',
    badge: 'Curious',
    color: '#6366F1',
    bgColor: '#EEF2FF',
    icon: '🚀'
  },
  {
    id: 'high_school',
    title: 'High School',
    grades: 'Grades 9 – 12',
    description: 'CBSE & State Board rigor, formulas, ISRO rockets, practical engineering',
    badge: 'Achiever',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
    icon: '⚡'
  },
  {
    id: 'college',
    title: 'College / Competitive',
    grades: 'JEE / NEET / Degree',
    description: 'Deep mathematical rigor, mechanisms, advanced biomedical & tech models',
    badge: 'Master',
    color: '#EC4899',
    bgColor: '#FDF2F8',
    icon: '🎓'
  }
];

export const getLevelById = (id) => {
  return ACADEMIC_LEVELS.find(lvl => lvl.id === id) || ACADEMIC_LEVELS[1];
};
