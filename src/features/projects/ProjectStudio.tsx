
import type { CSSProperties } from 'react';
import type { ProjectData } from '../../types/studio';

type ProjectStudioProps = {
  data: ProjectData;
  updateField: (
    field: 'project' | 'story' | 'mainCharacter' | 'style',
    value: string
  ) => void;
  saveProject: () => void;
  styles: Record<string, CSSProperties>;
};

export default function ProjectStudio({
  data,
  updateField,
  saveProject,
  styles,
}: ProjectStudioProps) {
  return (
    <section>
      <h2>Project Studio</h2>

      <div>
        <h3>Production Panel</h3>

        <label style={styles.label}>Project Name</label>
        <input
          style={styles.input}
          value={data.project}
          onChange={(event) =>
            updateField('project', event.target.value)
          }
        />

        <label style={styles.label}>Main Character</label>
        <input
          style={styles.input}
          value={data.mainCharacter}
          onChange={(event) =>
            updateField('mainCharacter', event.target.value)
          }
        />

        <h3>Story Development</h3>
        <textarea
          style={styles.input}
          value={data.story}
          onChange={(event) =>
            updateField('story', event.target.value)
          }
        />

        <h3>Cinematic Visual Style</h3>
        <input
          style={styles.input}
          value={data.style}
          onChange={(event) =>
            updateField('style', event.target.value)
          }
        />

        <button
          style={styles.button}
          onClick={saveProject}
        >
          Save Project
        </button>
      </div>
    </section>
  );
}
