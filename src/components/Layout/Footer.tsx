import React, { useState } from 'react';
import { SavedScenario } from '../../types';
import './Footer.css';

interface FooterProps {
  onExportPDF: () => void;
  onExportExcel: () => void;
  onReset: () => void;
  onSaveScenario: (name: string) => void;
  onLoadScenario: (name: string) => void;
  onDeleteScenario: (name: string) => void;
  scenarios: SavedScenario[];
}

export const Footer: React.FC<FooterProps> = ({
  onExportPDF,
  onExportExcel,
  onReset,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  scenarios,
}) => {
  const [scenarioName, setScenarioName] = useState('');
  const [showScenarios, setShowScenarios] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = () => {
    if (scenarioName.trim()) {
      onSaveScenario(scenarioName.trim());
      setScenarioName('');
    }
  };

  const handleReset = () => {
    if (showResetConfirm) {
      onReset();
      setShowResetConfirm(false);
    } else {
      setShowResetConfirm(true);
    }
  };

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3 className="footer-heading">Eksport</h3>
          <div className="footer-buttons">
            <button className="btn btn-primary" onClick={onExportPDF}>
              Last ned PDF
            </button>
            <button className="btn btn-primary" onClick={onExportExcel}>
              Last ned Excel
            </button>
          </div>
        </div>

        <div className="footer-section">
          <h3 className="footer-heading">Scenarioer</h3>
          <div className="scenario-save">
            <input
              type="text"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder="Navn på scenario..."
              className="scenario-input"
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button className="btn btn-accent" onClick={handleSave} disabled={!scenarioName.trim()}>
              Lagre
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setShowScenarios(!showScenarios)}
            >
              {showScenarios ? 'Skjul' : 'Vis lagrede'} ({scenarios.length})
            </button>
          </div>
          {showScenarios && scenarios.length > 0 && (
            <div className="scenario-list">
              {scenarios.map((s) => (
                <div key={s.name} className="scenario-item">
                  <span className="scenario-name">{s.name}</span>
                  <span className="scenario-date">
                    {new Date(s.timestamp).toLocaleDateString('nb-NO')}
                  </span>
                  <button className="btn btn-sm btn-accent" onClick={() => onLoadScenario(s.name)}>
                    Last inn
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => onDeleteScenario(s.name)}
                  >
                    Slett
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="footer-section">
          {showResetConfirm ? (
            <div className="reset-confirm">
              <span>Er du sikker? Alle data vil bli nullstilt.</span>
              <button className="btn btn-danger" onClick={handleReset}>
                Ja, nullstill
              </button>
              <button className="btn btn-secondary" onClick={() => setShowResetConfirm(false)}>
                Avbryt
              </button>
            </div>
          ) : (
            <button className="btn btn-secondary" onClick={handleReset}>
              Ny beregning
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
