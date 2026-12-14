
export default function Cinema() {
  return (
    <section id="cinema" style={{ marginBottom: '32px' }}>
      <h2 style={{ fontSize: '20px' }}>🎬 Cinema</h2>

      <p style={{ color: '#929aaa', fontSize: '12px' }}>
        Discover movies, series and African stories.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
        gap: '12px'
      }}>
        {[
          ['🎞️', 'Featured Movies', '#293a43'],
          ['📺', 'TV Series', '#382e43'],
          ['🌍', 'Documentaries', '#294239'],
          ['🎭', 'African Stories', '#49382b']
        ].map(item => (
          <div key={item[1]} style={{
            background: item[2],
            border: '1px solid #46515a',
            borderRadius: '12px',
            minHeight: '125px',
            padding: '15px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: '31px' }}>{item[0]}</span>
            <strong style={{ fontSize: '12px' }}>{item[1]}</strong>
            <span style={{ color: '#b7ff00', fontSize: '9px' }}>
              COMING SOON
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
