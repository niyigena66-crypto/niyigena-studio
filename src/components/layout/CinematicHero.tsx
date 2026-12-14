
type CinematicHeroProps = {
  onStartCreating: () => void;
};

export default function CinematicHero({
  onStartCreating
}: CinematicHeroProps) {
  return (
    <>
      {/* CINEMATIC HERO */}
      <section style={{
        minHeight: '350px',
        borderRadius: '17px',
        padding: '25px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        background:
          'linear-gradient(90deg, rgba(3,7,12,0.97), rgba(3,7,12,0.65), rgba(3,7,12,0.12)), linear-gradient(135deg, #334b40, #182c35 50%, #59452e)',
        border: '1px solid #35483e',
        marginBottom: '30px'
      }}>
        <span style={{
          color: '#b7ff00',
          fontSize: '11px',
          letterSpacing: '3px',
          fontWeight: 'bold'
        }}>
          WELCOME TO NIYIGENA GLOBAL
        </span>

        <h1 style={{
          fontSize: 'clamp(32px, 7vw, 51px)',
          maxWidth: '570px',
          lineHeight: 1.08,
          margin: '13px 0'
        }}>
          Imagine It. Create It. Grow It.
        </h1>

        <p style={{
          color: '#d2d9d5',
          fontSize: '14px',
          lineHeight: 1.7,
          maxWidth: '450px'
        }}>
          One creative destination for AI filmmaking,
          advertising, branding and digital business.
        </p>

        <button
          onClick={onStartCreating}
          style={{
            width: 'fit-content',
            background: '#b7ff00',
            color: '#10150a',
            border: 'none',
            borderRadius: '7px',
            padding: '14px 20px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          START CREATING →
        </button>
      </section>
    </>
  );
}
