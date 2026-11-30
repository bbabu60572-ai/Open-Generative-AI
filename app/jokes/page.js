'use client';

import { useState } from 'react';
import styles from './page.module.css';

const JOKE_API = 'https://official-joke-api.appspot.com/random_joke';

export default function JokesPage() {
  const [joke, setJoke] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function getJoke() {
    setIsLoading(true);
    setError('');
    setCopied(false);

    try {
      const response = await fetch(JOKE_API, { cache: 'no-store' });
      if (!response.ok) throw new Error('The joke service is unavailable right now.');

      const result = await response.json();
      if (typeof result.setup !== 'string' || typeof result.punchline !== 'string') {
        throw new Error('The joke service returned an unexpected response.');
      }

      setJoke({ setup: result.setup, punchline: result.punchline });
    } catch (requestError) {
      setError(requestError.message || 'Could not load a joke. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  async function copyJoke() {
    if (!joke) return;

    try {
      await navigator.clipboard.writeText(`${joke.setup}\n${joke.punchline}`);
      setCopied(true);
    } catch {
      setError('Clipboard access is unavailable in this browser.');
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="page-title">
        <div className={styles.icon} aria-hidden="true">☻</div>
        <p className={styles.eyebrow}>A little joy, on demand</p>
        <h1 id="page-title">The Joke Jar</h1>
        <p className={styles.intro}>Need a laugh? Pick a fresh joke from the internet.</p>

        <div className={styles.joke} aria-live="polite" aria-atomic="true">
          {isLoading ? (
            <p className={styles.placeholder}>Finding a good one…</p>
          ) : joke ? (
            <>
              <p className={styles.setup}>{joke.setup}</p>
              <p className={styles.punchline}>{joke.punchline}</p>
            </>
          ) : (
            <p className={styles.placeholder}>Your next laugh is one click away.</p>
          )}
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.actions}>
          <button className={styles.primaryButton} onClick={getJoke} disabled={isLoading}>
            {isLoading ? 'Getting a joke…' : joke ? 'Tell me another' : 'Get a joke'}
            {!isLoading && <span aria-hidden="true"> →</span>}
          </button>
          {joke && (
            <button className={styles.copyButton} onClick={copyJoke}>
              {copied ? 'Copied!' : 'Copy joke'}
            </button>
          )}
        </div>

        <p className={styles.footer}>Random jokes, fetched fresh with every click.</p>
      </section>
    </main>
  );
}
