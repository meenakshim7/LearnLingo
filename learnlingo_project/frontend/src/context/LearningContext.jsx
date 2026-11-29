import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

const LearningContext = createContext(null);

export const LearningProvider = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [student, setStudent] = useState({
    name: 'Aarav Sharma',
    academic_level: 'middle_school',
    preferred_language: 'en',
    interests: ['Physics', 'Biology', 'Mathematics']
  });
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedLevel, setSelectedLevel] = useState('middle_school');
  const [activeTopic, setActiveTopic] = useState('Photosynthesis');
  const [activeQuestion, setActiveQuestion] = useState('How do leaves make food using sunlight?');
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Load profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await api.getProfile();
        if (profile) {
          setStudent(profile);
          setSelectedLanguage(profile.preferred_language || 'en');
          setSelectedLevel(profile.academic_level || 'middle_school');
        }
      } catch (err) {
        console.warn('Could not load profile from backend, using defaults:', err);
      }
    };
    fetchProfile();
    refreshStats();
  }, []);

  const refreshStats = async () => {
    setLoadingStats(true);
    try {
      const data = await api.getDashboardStats();
      if (data) {
        setStats(data);
      }
    } catch (err) {
      console.warn('Failed to load stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const updateProfile = async (updatedData) => {
    try {
      const result = await api.updateProfile(updatedData);
      setStudent(result);
      if (result.preferred_language) setSelectedLanguage(result.preferred_language);
      if (result.academic_level) setSelectedLevel(result.academic_level);
      return result;
    } catch (err) {
      console.error('Failed to update profile:', err);
      setStudent(prev => ({ ...prev, ...updatedData }));
    }
  };

  const switchLanguage = (langCode) => {
    setSelectedLanguage(langCode);
    updateProfile({ preferred_language: langCode });
  };

  const switchLevel = (levelId) => {
    setSelectedLevel(levelId);
    updateProfile({ academic_level: levelId });
  };

  const startTopicExploration = (topic, starterQuestion = '') => {
    setActiveTopic(topic);
    setActiveQuestion(starterQuestion || `Can you explain ${topic}?`);
    setCurrentScreen('workspace');
  };

  const startVoiceQuiz = (topic) => {
    setActiveTopic(topic || activeTopic || 'Photosynthesis');
    setCurrentScreen('quiz');
  };

  return (
    <LearningContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        student,
        setStudent,
        selectedLanguage,
        switchLanguage,
        selectedLevel,
        switchLevel,
        activeTopic,
        setActiveTopic,
        activeQuestion,
        setActiveQuestion,
        startTopicExploration,
        startVoiceQuiz,
        stats,
        refreshStats,
        loadingStats,
        isOnboardingOpen,
        setIsOnboardingOpen,
        updateProfile
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
};
