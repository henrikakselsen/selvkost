import React from 'react';
import './Sidebar.css';

interface SidebarProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  stepsValid: Record<number, boolean>;
}

const STEPS = [
  { num: 1, label: 'Grunnleggende parametre' },
  { num: 2, label: 'Investeringsplan' },
  { num: 3, label: 'Selvkostkalkyle' },
  { num: 4, label: 'Utjevning metode 1' },
  { num: 5, label: 'Utjevning metode 2' },
  { num: 6, label: 'Resultat og grafer' },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentStep, onStepChange, stepsValid }) => {
  return (
    <nav className="sidebar">
      <ul className="sidebar-list">
        {STEPS.map(({ num, label }) => {
          const isActive = currentStep === num;
          const isDisabled = !stepsValid[num];
          return (
            <li key={num}>
              <button
                className={`sidebar-item ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
                onClick={() => !isDisabled && onStepChange(num)}
                disabled={isDisabled}
              >
                <span className="sidebar-step-num">{num}</span>
                <span className="sidebar-step-label">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
