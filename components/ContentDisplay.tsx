/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

interface ContentDisplayProps {
  content: string;
  relatedTopics: string[];
  isLoading: boolean;
  onWordClick: (word: string) => void;
}

const InteractiveContent: React.FC<{
  content: string;
  onWordClick: (word: string) => void;
}> = ({ content, onWordClick }) => {
  // Split the content into paragraphs based on double newlines
  const paragraphs = content.split(/\n\n+/);

  return (
    <div className="definition-paragraphs">
      {paragraphs.map((para, pIdx) => {
        // Regex to split while keeping whitespace and punctuation
        const tokens = para.split(/(\s+|[.,!?;:()"'])/);
        
        return (
          <p key={pIdx} style={{ fontSize: '1.2rem', lineHeight: '1.8', marginBottom: '1.5rem' }}>
            {tokens.map((token, index) => {
              // Only make alphanumeric words clickable
              if (/^[a-zA-Z0-9]+$/.test(token)) {
                return (
                  <button
                    key={`${pIdx}-${index}`}
                    onClick={() => onWordClick(token)}
                    className="interactive-word"
                    aria-label={`Explore ${token}`}
                  >
                    {token}
                  </button>
                );
              }
              return <span key={`${pIdx}-${index}`}>{token}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
};

const ContentDisplay: React.FC<ContentDisplayProps> = ({ 
  content, 
  relatedTopics, 
  isLoading, 
  onWordClick 
}) => {
  return (
    <div>
      <div className="definition-text">
        <InteractiveContent content={content} onWordClick={onWordClick} />
        {isLoading && <span className="blinking-cursor"></span>}
      </div>

      {relatedTopics.length > 0 && (
        <section className="related-section">
          <h3 className="related-title">See Also</h3>
          <div className="related-links">
            {relatedTopics.map((topic, idx) => (
              <button 
                key={idx} 
                className="related-link"
                onClick={() => onWordClick(topic)}
              >
                {topic}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ContentDisplay;
