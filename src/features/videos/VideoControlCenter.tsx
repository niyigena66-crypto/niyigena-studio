
import { useMemo, useState, type CSSProperties } from 'react';

type VideoCategory =
  | 'Movies'
  | 'Series'
  | 'Music Videos'
  | 'Documentaries'
  | 'Education'
  | 'Ads'
  | 'Other';

type VideoItem = {
  id: string;
  title: string;
  description: string;
  category: VideoCategory;
  videoUrl: string;
  posterUrl: string;
  published: boolean;
  featured: boolean;
};

const categories: VideoCategory[] = [
  'Movies',
  'Series',
  'Music Videos',
  'Documentaries',
  'Education',
  'Ads',
  'Other',
];

const styles: Record<string, CSSProperties> = {
  page: {
    background: '#090b12',
    color: '#f5f2e9',
    padding: '22px',
    borderRadius: '18px',
    fontFamily: 'Arial, sans-serif',
    border: '1px solid #292d3a',
  },
  panel: {
    background: '#141824',
    border: '1px solid #292f40',
    borderRadius: '14px',
    padding: '18px',
    marginBottom: '22px',
  },
  input: {
    width: '100%',
    padding: '13px',
    marginTop: '7px',
    marginBottom: '15px',
    background: '#0c101a',
    color: '#fff',
    border: '1px solid #343b4d',
    borderRadius: '8px',
    boxSizing: 'border-box',
  },
  goldButton: {
    padding: '11px 15px',
    background: '#d6b56d',
    color: '#11131a',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  muted: {
    color: '#969dad',
    fontSize: '13px',
  },
};

export default function VideoControlCenter() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Movies');
  const [videoUrl, setVideoUrl] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [message, setMessage] = useState('');

  const featured = videos.find((video) => video.featured);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const matchesSearch =
        video.title.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        filter === 'All' || video.category === filter;

      return matchesSearch && matchesCategory;
    });
  }, [videos, search, filter]);

  const addVideo = () => {
    if (!title.trim() || !videoUrl.trim()) {
      setMessage('Please enter a title and video URL.');
      return;
    }

    const newVideo: VideoItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category,
      videoUrl: videoUrl.trim(),
      posterUrl: posterUrl.trim(),
      published: false,
      featured: videos.length === 0,
    };

    setVideos((current) => [...current, newVideo]);

    setTitle('');
    setDescription('');
    setVideoUrl('');
    setPosterUrl('');
    setCategory('Movies');
    setMessage('Video added to this session. It is not public yet.');
  };

  const setFeaturedVideo = (id: string) => {
    setVideos((current) =>
      current.map((video) => ({
        ...video,
        featured: video.id === id,
      }))
    );
    setMessage('Featured video updated in this session.');
  };

  const togglePublish = (id: string) => {
    setVideos((current) =>
      current.map((video) =>
        video.id === id
          ? { ...video, published: !video.published }
          : video
      )
    );
    setMessage('Publication status changed in this session only.');
  };

  const deleteVideo = (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this video from this session?'
    );

    if (!confirmed) return;

    setVideos((current) => {
      const remaining = current.filter((video) => video.id !== id);

      if (!remaining.some((video) => video.featured) && remaining.length > 0) {
        remaining[0] = { ...remaining[0], featured: true };
      }

      return remaining;
    });

    setMessage('Video removed from this session.');
  };

  const inputStyle = styles.input;

  return (
    <section style={styles.page}>
      <header style={{ marginBottom: 25 }}>
        <p style={{
          color: '#d6b56d',
          letterSpacing: '3px',
          fontSize: '11px',
          fontWeight: 700,
        }}>
          NIYIGENA GLOBAL
        </p>

        <h1 style={{ fontSize: '30px', margin: '8px 0' }}>
          Video Control Center
        </h1>

        <p style={styles.muted}>
          Manage your video collection and featured content.
        </p>
      </header>

      <div style={{
        ...styles.panel,
        background: 'linear-gradient(120deg, #20283a, #111622)',
      }}>
        <p style={{
          color: '#d6b56d',
          fontSize: '11px',
          letterSpacing: '2px',
          fontWeight: 700,
        }}>
          FEATURED VIDEO
        </p>

        {featured ? (
          <>
            {featured.posterUrl && (
              <img
                src={featured.posterUrl}
                alt={featured.title}
                style={{
                  width: '100%',
                  maxHeight: '340px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                }}
              />
            )}

            <h2>{featured.title}</h2>
            <p style={styles.muted}>{featured.description}</p>

            <video
              src={featured.videoUrl}
              controls
              playsInline
              style={{
                width: '100%',
                maxHeight: '420px',
                background: '#000',
                borderRadius: '12px',
              }}
            />
          </>
        ) : (
          <div style={{
            padding: '35px 10px',
            textAlign: 'center',
            color: '#969dad',
          }}>
            <h2>No Featured Video</h2>
            <p>Add a video and select it as featured.</p>
          </div>
        )}
      </div>

      <div style={styles.panel}>
        <h2>Add New Video</h2>

        <label>Video Title</label>
        <input
          style={inputStyle}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter video title"
        />

        <label>Description</label>
        <textarea
          style={{ ...inputStyle, minHeight: 90 }}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe this video"
        />

        <label>Category</label>
        <select
          style={inputStyle}
          value={category}
          onChange={(event) =>
            setCategory(event.target.value as VideoCategory)
          }
        >
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <label>Video URL</label>
        <input
          style={inputStyle}
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          placeholder="Paste a video URL"
        />

        <label>Poster Image URL</label>
        <input
          style={inputStyle}
          value={posterUrl}
          onChange={(event) => setPosterUrl(event.target.value)}
          placeholder="Paste a poster image URL"
        />

        <button
          type="button"
          style={styles.goldButton}
          onClick={addVideo}
        >
          + Add Video
        </button>

        {message && (
          <p style={{ color: '#d6b56d', marginTop: 14 }}>
            {message}
          </p>
        )}

        <p style={styles.muted}>
          Prototype: videos added here are temporary and are not visible to other users.
        </p>
      </div>

      <div>
        <h2>Video Collection</h2>

        <input
          style={inputStyle}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search videos..."
        />

        <select
          style={inputStyle}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="All">All Categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <p style={styles.muted}>
          {filteredVideos.length} video(s) in this view
        </p>

        {filteredVideos.length === 0 ? (
          <div style={{
            ...styles.panel,
            textAlign: 'center',
            color: '#969dad',
          }}>
            No videos found.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 15,
          }}>
            {filteredVideos.map((video) => (
              <article
                key={video.id}
                style={{
                  ...styles.panel,
                  marginBottom: 0,
                  padding: 13,
                }}
              >
                {video.posterUrl ? (
                  <img
                    src={video.posterUrl}
                    alt={video.title}
                    style={{
                      width: '100%',
                      height: 145,
                      objectFit: 'cover',
                      borderRadius: 9,
                    }}
                  />
                ) : (
                  <div style={{
                    height: 145,
                    background: '#0c101a',
                    borderRadius: 9,
                    display: 'grid',
                    placeItems: 'center',
                    color: '#777f91',
                  }}>
                    VIDEO
                  </div>
                )}

                <h3>{video.title}</h3>
                <p style={styles.muted}>{video.category}</p>

                <p style={{
                  color: video.published ? '#80c49a' : '#d6b56d',
                  fontSize: 12,
                }}>
                  {video.published ? 'Published (local only)' : 'Unpublished'}
                </p>

                <div style={{
                  display: 'grid',
                  gap: 8,
                }}>
                  <button
                    type="button"
                    style={styles.goldButton}
                    onClick={() => setFeaturedVideo(video.id)}
                  >
                    {video.featured ? '★ Featured' : 'Set Featured'}
                  </button>

                  <button
                    type="button"
                    style={{
                      ...styles.goldButton,
                      background: video.published ? '#8b5555' : '#527e65',
                      color: '#fff',
                    }}
                    onClick={() => togglePublish(video.id)}
                  >
                    {video.published ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    type="button"
                    style={{
                      ...styles.goldButton,
                      background: '#8b3f45',
                      color: '#fff',
                    }}
                    onClick={() => deleteVideo(video.id)}
                  >
                    Delete Video
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
