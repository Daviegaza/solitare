import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import styles from './HowToPlayPage.module.css';

const RULES = [
  { title: 'Goal', icon: '🏆', text: 'Move all 52 cards to the four foundation piles, building each from Ace to King in the same suit.' },
  { title: 'Tableau', icon: '📋', text: 'Arrange cards in descending order, alternating red and black. Only a King (or a sequence starting with a King) can be placed in an empty column.' },
  { title: 'Foundations', icon: '🏰', text: 'Four piles, one for each suit. Start with an Ace, then build up: 2, 3, 4... through King.' },
  { title: 'Stock & Waste', icon: '📚', text: 'Tap the stock pile to draw cards. In Draw One, you see one card at a time. In Draw Three, you see three, but only the top one is playable.' },
  { title: 'Moving Cards', icon: '👆', text: 'Tap a card (or sequence) to select it, then tap where you want it to go. You can also drag cards with your finger or mouse.' },
  { title: 'Undo', icon: '↩️', text: 'Made a mistake? Tap Undo to reverse your last move. Or press U on a keyboard.' },
  { title: 'Hints', icon: '💡', text: 'Stuck? Tap the lightbulb for a hint showing the best move. Or press H on a keyboard.' },
  { title: 'Auto-Complete', icon: '⚡', text: 'When all cards are face-up and only foundation moves remain, the Auto-Complete button will appear. Tap it to finish the game automatically.' },
  { title: 'Winning', icon: '🎉', text: 'You win when all four foundations have 13 cards. Enjoy the celebration!' },
  { title: 'Daily Challenges', icon: '📅', text: 'A new puzzle every day with the same deal for everyone. Compare your score with players worldwide.' },
];

export const HowToPlayPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <h1 className={styles.title}>How to Play</h1>
        </div>

        <div className={styles.rules}>
          {RULES.map((rule, i) => (
            <div key={i} className={styles.rule}>
              <span className={styles.ruleIcon}>{rule.icon}</span>
              <div>
                <h3 className={styles.ruleTitle}>{rule.title}</h3>
                <p className={styles.ruleText}>{rule.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
