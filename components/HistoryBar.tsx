/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface HistoryBarProps {
  history: string[];
  onNavigate: (topic: string) => void;
}

const HistoryBar: React.FC<HistoryBarProps> = ({ history, onNavigate }) => {
  if (history.length <= 1) return null;

  return (
    <div className="history-track" aria-label="Exploration history">
      <span>Chronicle:</span>
      {history.slice(1).reverse().map((item, idx) => (
        <React.Fragment key={idx}>
          <button 
            className="history-item"
            onClick={() => onNavigate(item)}
          >
            {item}
          </button>
          {idx < history.length - 2 && <span>&rsaquo;</span>}
        </React.Fragment>
      ))}
    </div>
  );
};

export default HistoryBar;