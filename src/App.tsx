import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useSettingsStore, useMissionStore } from '@/store';

const SplashPage = lazy(() => import('@/pages/SplashPage').then((module) => ({ default: module.SplashPage })));
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage').then((module) => ({ default: module.OnboardingPage })));
const ProfileSetupPage = lazy(() => import('@/pages/ProfileSetupPage').then((module) => ({ default: module.ProfileSetupPage })));
const LobbyPage = lazy(() => import('@/pages/LobbyPage').then((module) => ({ default: module.LobbyPage })));
const ModesPage = lazy(() => import('@/pages/ModesPage').then((module) => ({ default: module.ModesPage })));
const GamePage = lazy(() => import('@/pages/GamePage').then((module) => ({ default: module.GamePage })));
const FreeCellPage = lazy(() => import('@/pages/FreeCellPage').then((module) => ({ default: module.FreeCellPage })));
const DailyChallengePage = lazy(() => import('@/pages/DailyChallengePage').then((module) => ({ default: module.DailyChallengePage })));
const JourneyPage = lazy(() => import('@/pages/JourneyPage').then((module) => ({ default: module.JourneyPage })));
const MissionsPage = lazy(() => import('@/pages/MissionsPage').then((module) => ({ default: module.MissionsPage })));
const AchievementsPage = lazy(() => import('@/pages/AchievementsPage').then((module) => ({ default: module.AchievementsPage })));
const StatisticsPage = lazy(() => import('@/pages/StatisticsPage').then((module) => ({ default: module.StatisticsPage })));
const ThemesPage = lazy(() => import('@/pages/ThemesPage').then((module) => ({ default: module.ThemesPage })));
const CardBacksPage = lazy(() => import('@/pages/CardBacksPage').then((module) => ({ default: module.CardBacksPage })));
const RewardsPage = lazy(() => import('@/pages/RewardsPage').then((module) => ({ default: module.RewardsPage })));
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage').then((module) => ({ default: module.LeaderboardPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((module) => ({ default: module.ProfilePage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const HowToPlayPage = lazy(() => import('@/pages/HowToPlayPage').then((module) => ({ default: module.HowToPlayPage })));

function LoadingFallback() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100dvh', background: 'radial-gradient(circle, #07513c, #011914)' }}>
      <div style={{ color: '#f4c653', fontSize: '32px' }} aria-label="Loading Solitaire Royale">♠</div>
    </div>
  );
}

export const App: React.FC = () => {
  const accessibility = useSettingsStore((s) => s.settings.accessibility);
  const leftHanded = useSettingsStore((s) => s.settings.game.leftHanded);

  // Surface accessibility settings as root attributes so plain CSS can react to them.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.reducedMotion = String(accessibility.reducedMotion);
    root.dataset.highContrast = String(accessibility.highContrast);
    root.dataset.largePrint = String(accessibility.largePrint);
    root.dataset.leftHanded = String(leftHanded);
  }, [accessibility, leftHanded]);

  useEffect(() => {
    useMissionStore.getState().checkResets();
  }, []);

  return (
  <MotionConfig reducedMotion={accessibility.reducedMotion ? 'always' : 'user'}>
  <BrowserRouter>
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<LobbyPage />} />
        <Route path="/splash" element={<SplashPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/profile-setup" element={<ProfileSetupPage />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path="/modes" element={<ModesPage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/freecell" element={<FreeCellPage />} />
        <Route path="/daily-challenge" element={<DailyChallengePage />} />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/missions" element={<MissionsPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/themes" element={<ThemesPage />} />
        <Route path="/card-backs" element={<CardBacksPage />} />
        <Route path="/rewards" element={<RewardsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/how-to-play" element={<HowToPlayPage />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
  </MotionConfig>
  );
};
