
import type { ProjectData } from '../../types/studio';

type ContinueProjectProps = {
  data: ProjectData;
  onContinue: () => void;
};

export default function ContinueProject({
  data,
  onContinue,
}: ContinueProjectProps) {
  return (
    <section style={{ marginBottom: '32px' }}>
      <h2 style={{ fontSize: '20px' }}>
        Continue Your Project
      </h2>

      <div style={{
        background: 'linear-gradient(110deg, #25372f, #17212b)',
        border: '1px solid #394b40',
        borderRadius: '13px',
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        <div>
          <span style={{
            color: '#b7ff00',
            fontSize: '10px',
            letterSpacing: '2px'
          }}>
            RECENT PROJECT
          </span>

          <h3 style={{ margin: '9px 0' }}>
            {data.project || 'Your Film Project'}
          </h3>

          <p style={{
            color: '#aab5ae',
            fontSize: '12px',
            margin: 0
          }}>
            {data.characters.length} Characters • {data.scenes.length} Scenes
          </p>
        </div>

        <button
          onClick={onContinue}
          style={{
            background: '#b7ff00',
            color: '#10150a',
            padding: '12px 17px',
            border: 'none',
            borderRadius: '7px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          CONTINUE →
        </button>
      </div>
    </section>
  );
}
