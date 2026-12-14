import type { Tab } from '../../types/studio';

type AIFilmStudioProps = {
  setActiveTab: (tab: Tab) => void;
};

export default function AIFilmStudio({
  setActiveTab,
}: AIFilmStudioProps) {
  return (
    <section id="film" style={{ marginBottom: '32px' }}>
      <h2 style={{ fontSize: '20px' }}>
        ✨ AI Film Studio
      </h2>

      <p style={{ color: '#929aaa', fontSize: '12px' }}>
        Your complete filmmaking workspace.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: '12px',
        }}
      >
        {[
          { name: 'Project Studio', icon: '🎬', tab: 'project' },
          { name: 'Characters', icon: '👤', tab: 'characters' },
          { name: 'Scene Studio', icon: '🎥', tab: 'scenes' },
          { name: 'AI Video Generator', icon: '✨', tab: 'prompt' },
        ].map((item) => (
          <button
            key={item.name}
            onClick={() => setActiveTab(item.tab as Tab)}
            style={{
              background: '#171e29',
              border: '1px solid #303b4b',
              borderRadius: '12px',
              padding: '18px',
              color: '#ffffff',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: '28px', marginBottom: '12px' }}>
              {item.icon}
            </div>

            <strong style={{ fontSize: '13px' }}>
              {item.name}
            </strong>

            <p
              style={{
                color: '#b7ff00',
                fontSize: '10px',
                marginBottom: 0,
              }}
            >
              OPEN STUDIO →
            </p>
          </button>
        ))}
      </div>

      <div
        style={{
          marginTop: '13px',
          padding: '14px',
          background: '#111923',
          border: '1px solid #303b4b',
          borderRadius: '10px',
        }}
      >
        <strong style={{ fontSize: '12px' }}>
          Video Formats
        </strong>

        <div
          style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
            marginTop: '10px',
          }}
        >
          <span
            style={{
              padding: '9px 12px',
              background: '#26352b',
              borderRadius: '7px',
              color: '#b7ff00',
              fontSize: '11px',
            }}
          >
            9:16 • Portrait
          </span>

          <span
            style={{
              padding: '9px 12px',
              background: '#26352b',
              borderRadius: '7px',
              color: '#b7ff00',
              fontSize: '11px',
            }}
          >
            16:9 • Landscape
          </span>
        </div>

        <p
          style={{
            color: '#929aaa',
            fontSize: '10px',
            marginBottom: 0,
          }}
        >
          Format selection is planned for the video generation workflow.
        </p>
      </div>
    </section>
  );
}
