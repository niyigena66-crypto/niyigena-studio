type HomeDashboardProps = {
  onNavigate: (page: string) => void;
};

const studios = [
  { id: 'ad', icon: '⚡', name: 'Ad Maker', description: 'Create ads in seconds', tag: 'POPULAR' },
  { id: 'marketing', icon: '📢', name: 'Marketing Studio', description: 'Grow your audience' },
  { id: 'film', icon: '🎬', name: 'Film Studio', description: 'Create cinematic stories' },
  { id: 'vfx', icon: '✨', name: 'Visual Effects', description: 'Bring visuals to life' },
  { id: 'templates', icon: '📐', name: 'Templates', description: 'Start with inspiration' },
];

const templates = [
  { name: 'Cinematic Brand Story', category: 'VIDEO', icon: '🎥' },
  { name: 'Product Promotion', category: 'ADVERTISING', icon: '🛍️' },
  { name: 'Social Media Campaign', category: 'MARKETING', icon: '📱' },
  { name: 'Creative Business Intro', category: 'BRANDING', icon: '💡' },
  { name: 'Film Poster Concept', category: 'CINEMA', icon: '🎞️' },
  { name: 'Modern Brand Identity', category: 'DESIGN', icon: '🎨' },
];

export default function HomeDashboard({
  onNavigate,
}: HomeDashboardProps) {
  return (
    <main className="dashboard-content">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">YOUR CREATIVE WORKSPACE</p>
          <h1>Welcome to NIYIGENA Studio</h1>
          <p>Imagine it. Create it. Grow it.</p>
        </div>

        <button
          className="header-create-btn"
          onClick={() => onNavigate('ad')}
        >
          + Create New
        </button>
      </header>

      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">CREATIVE POWERHOUSE</span>
          <h2>Turn Your Ideas Into Reality.</h2>
          <p>
            Create films, advertisements, brands and marketing
            experiences in one creative workspace.
          </p>

          <button
            className="hero-btn"
            onClick={() => onNavigate('ad')}
          >
            Start Creating →
          </button>
        </div>

        <div className="hero-decoration">N</div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Your Creative Studios</h2>
            <p>Everything you need to bring ideas to life.</p>
          </div>
          <span className="view-label">EXPLORE STUDIOS</span>
        </div>

        <div className="studio-grid">
          {studios.map((studio) => (
            <button
              key={studio.id}
              className="studio-card"
              onClick={() => onNavigate(studio.id)}
            >
              <div className="studio-icon">{studio.icon}</div>

              {studio.tag && (
                <span className="studio-tag">{studio.tag}</span>
              )}

              <h3>{studio.name}</h3>
              <p>{studio.description}</p>
              <span className="card-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Explore Templates</h2>
            <p>Creative starting points for your next project.</p>
          </div>

          <button
            className="text-action"
            onClick={() => onNavigate('templates')}
          >
            View All →
          </button>
        </div>

        <div className="template-grid">
          {templates.map((template) => (
            <button
              key={template.name}
              className="template-card"
              onClick={() => onNavigate('templates')}
            >
              <div className="template-preview">
                <span>{template.icon}</span>
              </div>

              <div className="template-info">
                <small>{template.category}</small>
                <h3>{template.name}</h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="section-block quick-create-section">
        <div className="section-heading">
          <div>
            <h2>Quick Create</h2>
            <p>Choose a creative direction and get started.</p>
          </div>
        </div>

        <div className="quick-create-grid">
          <button onClick={() => onNavigate('ad')}>
            <span>⚡</span>
            <div>
              <h3>Create an Ad</h3>
              <p>Build an advertising concept.</p>
            </div>
            <b>→</b>
          </button>

          <button onClick={() => onNavigate('film')}>
            <span>🎬</span>
            <div>
              <h3>Create a Film</h3>
              <p>Start a cinematic project.</p>
            </div>
            <b>→</b>
          </button>

          <button onClick={() => onNavigate('brand')}>
            <span>🎨</span>
            <div>
              <h3>Build a Brand</h3>
              <p>Develop a visual identity.</p>
            </div>
            <b>→</b>
          </button>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>NIYIGENA STUDIO</span>
        <span>Imagine It. Create It. Grow It.</span>
      </footer>
    </main>
  );
                                        }
