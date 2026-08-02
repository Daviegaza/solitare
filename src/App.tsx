import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const SplashPage = lazy(() => import('@/pages/SplashPage').then((m) => ({ default: m.SplashPage })));
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const ProfileSetupPage = lazy(() => import('@/pages/ProfileSetupPage').then((m) => ({ default: m.ProfileSetupPage })));
const LobbyPage = lazy(() => import('@/pages/LobbyPage').then((m) => ({ default: m.LobbyPage })));
const ModesPage = lazy(() => import('@/pages/ModesPage').then((m) => ({ default: m.ModesPage })));
const GamePage = lazy(() => import('@/pages/GamePage').then((m) => ({ default: m.GamePage })));
const DailyChallengePage = lazy(() => import('@/pages/DailyChallengePage').then((m) => ({ default: m.DailyChallengePage })));
const JourneyPage = lazy(() => import('@/pages/JourneyPage').then((m) => ({ default: m.JourneyPage })));
const MissionsPage = lazy(() => import('@/pages/MissionsPage').then((m) => ({ default: m.MissionsPage })));
const AchievementsPage = lazy(() => import('@/pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })));
const StatisticsPage = lazy(() => import('@/pages/StatisticsPage').then((m) => ({ default: m.StatisticsPage })));
const ThemesPage = lazy(() => import('@/pages/ThemesPage').then((m) => ({ default: m.ThemesPage })));
const CardBacksPage = lazy(() => import('@/pages/CardBacksPage').then((m) => ({ default: m.CardBacksPage })));
const RewardsPage = lazy(() => import('@/pages/RewardsPage').then((m) => ({ default: m.RewardsPage })));
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const HowToPlayPage = lazy(() => import('@/pages/HowToPlayPage').then((m) => ({ default: m.HowToPlayPage })));

function LoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100dvh',
      background: 'radial-gradient(ellipse at center, #1a7a3a 0%, #0a2a10 100%)',
    }}>
      <div style={{ color: '#ffd700', fontSize: '24px' }}>🃏</div>
    </div>
  );
}

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/profile-setup" element={<ProfileSetupPage />} />
          <Route path="/lobby" element={<LobbyPage />} />
          <Route path="/modes" element={<ModesPage />} />
          <Route path="/game" element={<GamePage />} />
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
  );
};
