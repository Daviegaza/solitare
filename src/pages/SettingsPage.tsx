import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, Vibrate, Eye, Zap, RotateCcw } from 'lucide-react';
import { useSettingsStore } from '@/store';
import { BottomNav } from '@/components/common/BottomNav';
import styles from './SettingsPage.module.css';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, updateGameSettings, updateAudioSettings, updateAccessibilitySettings, resetSettings } =
    useSettingsStore();

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.title}>Settings</h1>
        </div>

        {/* Game Settings */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Game</h3>
          <div className={styles.settingRow}>
            <span>Auto-Flip Cards</span>
            <button
              className={`${styles.toggle} ${settings.game.autoFlip ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ autoFlip: !settings.game.autoFlip })}
            >
              {settings.game.autoFlip ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Auto-Move to Foundation</span>
            <button
              className={`${styles.toggle} ${settings.game.autoFoundation ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ autoFoundation: !settings.game.autoFoundation })}
            >
              {settings.game.autoFoundation ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Tap to Move</span>
            <button
              className={`${styles.toggle} ${settings.game.tapToMove ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ tapToMove: !settings.game.tapToMove })}
            >
              {settings.game.tapToMove ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Double-Tap Foundation</span>
            <button
              className={`${styles.toggle} ${settings.game.doubleTapFoundation ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ doubleTapFoundation: !settings.game.doubleTapFoundation })}
            >
              {settings.game.doubleTapFoundation ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Left-Handed Layout</span>
            <button
              className={`${styles.toggle} ${settings.game.leftHanded ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ leftHanded: !settings.game.leftHanded })}
            >
              {settings.game.leftHanded ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Winnable Deals Only</span>
            <button
              className={`${styles.toggle} ${settings.game.winnableDeals ? styles.toggleOn : ''}`}
              onClick={() => updateGameSettings({ winnableDeals: !settings.game.winnableDeals })}
            >
              {settings.game.winnableDeals ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Audio Settings */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Volume2 size={14} /> Audio
          </h3>
          <div className={styles.settingRow}>
            <span>Sound Effects</span>
            <button
              className={`${styles.toggle} ${settings.audio.sfxEnabled ? styles.toggleOn : ''}`}
              onClick={() => updateAudioSettings({ sfxEnabled: !settings.audio.sfxEnabled })}
            >
              {settings.audio.sfxEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>SFX Volume</span>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(settings.audio.sfxVolume * 100)}
              onChange={(e) => updateAudioSettings({ sfxVolume: Number(e.target.value) / 100 })}
              className={styles.slider}
            />
          </div>
        </div>

        {/* Accessibility */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Eye size={14} /> Accessibility
          </h3>
          <div className={styles.settingRow}>
            <span>Large Print Cards</span>
            <button
              className={`${styles.toggle} ${settings.accessibility.largePrint ? styles.toggleOn : ''}`}
              onClick={() => updateAccessibilitySettings({ largePrint: !settings.accessibility.largePrint })}
            >
              {settings.accessibility.largePrint ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>High Contrast</span>
            <button
              className={`${styles.toggle} ${settings.accessibility.highContrast ? styles.toggleOn : ''}`}
              onClick={() => updateAccessibilitySettings({ highContrast: !settings.accessibility.highContrast })}
            >
              {settings.accessibility.highContrast ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Haptic Feedback</span>
            <button
              className={`${styles.toggle} ${settings.accessibility.hapticFeedback ? styles.toggleOn : ''}`}
              onClick={() => updateAccessibilitySettings({ hapticFeedback: !settings.accessibility.hapticFeedback })}
            >
              {settings.accessibility.hapticFeedback ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Reduced Motion</span>
            <button
              className={`${styles.toggle} ${settings.accessibility.reducedMotion ? styles.toggleOn : ''}`}
              onClick={() => updateAccessibilitySettings({ reducedMotion: !settings.accessibility.reducedMotion })}
            >
              {settings.accessibility.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className={styles.settingRow}>
            <span>Four-Color Deck</span>
            <button
              className={`${styles.toggle} ${settings.accessibility.fourColorDeck ? styles.toggleOn : ''}`}
              onClick={() => updateAccessibilitySettings({ fourColorDeck: !settings.accessibility.fourColorDeck })}
            >
              {settings.accessibility.fourColorDeck ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Reset */}
        <div className={styles.section}>
          <button
            className={styles.resetBtn}
            onClick={() => {
              if (window.confirm('Reset all settings to default?')) {
                resetSettings();
              }
            }}
          >
            <RotateCcw size={14} />
            <span>Reset Settings</span>
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};
