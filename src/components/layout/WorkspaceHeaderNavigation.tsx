import type { CSSProperties } from 'react';

type WorkspaceHeaderNavigationProps = {
  project: string;
  savedMessage: string;
  onSaveProject: () => void;
  onNavigate: (
  tab: 'home' | 'project' | 'characters' | 'scenes' | 'prompt' | 'videos'
) => void;
  styles: Record<string, CSSProperties>;
};

export default function WorkspaceHeaderNavigation({
  project,
  savedMessage,
  onSaveProject,
  onNavigate,
  styles,
}: WorkspaceHeaderNavigationProps) {
  return (
    <>
      <header style={styles.header}>
        <h1>NIYIGENA STUDIO</h1>
        <p>AI Filmmaking Workspace</p>
        <p>{project}</p>

        <button style={styles.button} onClick={onSaveProject}>
          Save Project
        </button>

        {savedMessage && <p>{savedMessage}</p>}
      </header>

      <nav style={styles.nav}>
        <button
          style={styles.secondary}
          onClick={() => onNavigate('home')}
        >
          🏠 Home
        </button>

        <button
          style={styles.secondary}
          onClick={() => onNavigate('project')}
        >
          Project
        </button>

        <button
          style={styles.secondary}
          onClick={() => onNavigate('characters')}
        >
          Characters
        </button>

        <button
          style={styles.secondary}
          onClick={() => onNavigate('scenes')}
        >
          Scenes
        </button>

        <button
          style={styles.secondary}
          onClick={() => onNavigate('prompt')}
        >
          AI Studio
        </button>
             <button
          style={styles.secondary}
          onClick={() => onNavigate('videos')}
        >
          Videos
        </button>
      </nav>
    </>
  );
}
