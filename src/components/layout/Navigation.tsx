
type NavigationProps = {
  onFilmStudioClick: () => void;
};

export default function Navigation({
  onFilmStudioClick
}: NavigationProps) {
  return (
    <>
      {/* MAIN NAVIGATION */}
      <nav style={{
        display: 'flex',
        gap: '9px',
        overflowX: 'auto',
        paddingBottom: '14px',
        marginBottom: '15px'
      }}>
        {[
          {name: 'Home', id: 'home'},
          {name: 'Cinema', id: 'cinema'},
          {name: 'AI Film Studio', id: 'film'},
          {name: 'Advertising', id: 'advertising'},
          {name: 'Branding', id: 'branding'},
          {name: 'Marketing', id: 'marketing'}
        ].map(item => (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'film') {
                onFilmStudioClick();
              } else if (item.id !== 'home') {
                document.getElementById(item.id)?.scrollIntoView({
                  behavior: 'smooth'
                });
              }
            }}
            style={{
              flexShrink: 0,
              background: item.id === 'home' ? '#b7ff00' : '#171e29',
              color: item.id === 'home' ? '#10150a' : '#e1e6ef',
              border: '1px solid #303b4b',
              borderRadius: '22px',
              padding: '10px 15px',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            {item.name}
          </button>
        ))}
      </nav>
    </>
  );
}
