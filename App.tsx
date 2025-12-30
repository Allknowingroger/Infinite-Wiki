/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { streamDefinition, generateAsciiArt, AsciiArtData } from './services/geminiService';
import ContentDisplay from './components/ContentDisplay';
import SearchBar from './components/SearchBar';
import LoadingSkeleton from './components/LoadingSkeleton';
import AsciiArtDisplay from './components/AsciiArtDisplay';

const App: React.FC = () => {
  // Initialize topic from URL hash if available
  const initialTopic = useMemo(() => {
    const hash = window.location.hash.substring(1);
    return hash ? decodeURIComponent(hash) : 'Hypertext';
  }, []);

  const [currentTopic, setCurrentTopic] = useState<string>(initialTopic);
  const [content, setContent] = useState<string>('');
  const [relatedTopics, setRelatedTopics] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [asciiArt, setAsciiArt] = useState<AsciiArtData | null>(null);

  // Update URL hash when topic changes
  useEffect(() => {
    window.location.hash = encodeURIComponent(currentTopic);
  }, [currentTopic]);

  // Listen for hash changes (back/forward browser navigation)
  useEffect(() => {
    const handleHashChange = () => {
      const newTopic = window.location.hash.substring(1);
      if (newTopic && decodeURIComponent(newTopic) !== currentTopic) {
        setCurrentTopic(decodeURIComponent(newTopic));
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentTopic]);

  useEffect(() => {
    if (!currentTopic) return;

    let isCancelled = false;
    const fetchContentAndArt = async () => {
      setIsLoading(true);
      setError(null);
      setContent('');
      setRelatedTopics([]);
      setAsciiArt(null);

      // Art Generation
      generateAsciiArt(currentTopic)
        .then(art => { if (!isCancelled) setAsciiArt(art); })
        .catch(() => { if (!isCancelled) setAsciiArt({ art: `[ ${currentTopic.toUpperCase()} ]` }); });

      let fullStream = '';
      try {
        for await (const chunk of streamDefinition(currentTopic)) {
          if (isCancelled) break;
          fullStream += chunk;
          
          // Check if we hit the [RELATED] marker
          const splitPoint = fullStream.indexOf('[RELATED]');
          if (splitPoint !== -1) {
            const definitionPart = fullStream.substring(0, splitPoint).trim();
            setContent(definitionPart);
            
            // Extract related topics
            const relatedPart = fullStream.substring(splitPoint + 9).trim();
            if (relatedPart) {
              const topics = relatedPart.split(',').map(t => t.trim().replace(/[.]$/, '')).filter(Boolean);
              setRelatedTopics(topics);
            }
          } else {
            setContent(fullStream);
          }
        }
      } catch (e: any) {
        if (!isCancelled) setError(e.message || 'Generation failed');
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    fetchContentAndArt();
    return () => { isCancelled = true; };
  }, [currentTopic]);

  const handleTopicChange = useCallback((newTopic: string) => {
    const cleaned = newTopic.trim();
    if (cleaned && cleaned.toLowerCase() !== currentTopic.toLowerCase()) {
      setCurrentTopic(cleaned);
    }
  }, [currentTopic]);

  return (
    <div id="compendium-root">
      <SearchBar onSearch={handleTopicChange} isLoading={isLoading} />
      
      <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <AsciiArtDisplay artData={asciiArt} topic={currentTopic} />
      </header>
      
      <main className="main-content">
        <h2 style={{ 
          fontSize: '2.5rem', 
          marginBottom: '1.5rem', 
          textTransform: 'capitalize',
          letterSpacing: '-0.02em'
        }}>
          {currentTopic}
        </h2>

        {error && (
          <div style={{ color: 'red', borderLeft: '3px solid red', paddingLeft: '1rem' }}>
            {error}
          </div>
        )}
        
        {isLoading && content.length === 0 && !error && <LoadingSkeleton />}

        {content.length > 0 && !error && (
          <ContentDisplay 
            content={content} 
            relatedTopics={relatedTopics}
            isLoading={isLoading} 
            onWordClick={handleTopicChange} 
          />
        )}
      </main>
    </div>
  );
};

export default App;