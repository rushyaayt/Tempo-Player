import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Album, ArrowLeft, Check, ChevronDown, Clock3, Heart, Home, Library,
  ListMusic, ListPlus, MoreHorizontal, Pause, Play, Plus, Repeat, Repeat1,
  Search, Settings, Shuffle, SkipBack, SkipForward, Trash2, Upload,
  Volume1, Volume2, VolumeX, X, FolderOpen, RefreshCw, Download,
  Music2, Disc3, Mic2, History, SlidersHorizontal, Maximize2
} from 'lucide-react';
import './styles.css';

const pages = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'library', label: 'Your Library', icon: Library },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'albums', label: 'Albums', icon: Album },
  { id: 'artists', label: 'Artists', icon: Mic2 },
  { id: 'recent', label: 'Recently Played', icon: History },
  { id: 'liked', label: 'Liked Songs', icon: Heart },
  { id: 'local', label: 'Local Files', icon: FolderOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const defaultState = {
  tracks: [],
  folders: [],
  playlists: [{ id: 'liked', name: 'Liked Songs', description: 'Songs you love', trackIds: [], artwork: null }],
  liked: [],
  history: [],
  settings: { theme: 'dark', volume: 0.72, shuffle: false, repeat: 'off', resume: true },
  queue: [],
  currentTrackId: null,
  position: 0,
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function Cover({ track, size = 'large', className = '' }) {
  const letter = (track?.title || track?.name || 'M').charAt(0).toUpper();
  if (track?.artwork) return <img className={`cover ${size} ${className}`} src={track.artwork} alt="" />;
  return (
    <div className={`cover cover-fallback ${size} ${className}`} style={{ '--hue': (track?.title || '').length * 17 }}>
      <Music2 />
      {track?.title && <span>{letter}</span>}
    </div>
  );
}

function App() {
  const [data, setData] = useState(defaultState);
  const [page, setPage] = useState('home');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [currentId, setCurrentId] = useState(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.72);
  const [previousVolume, setPreviousVolume] = useState(0.72);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('off');
  const [toast, setToast] = useState('');
  const [playlistMenu, setPlaylistMenu] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    window.tempo?.getState().then((saved) => {
      if (!saved) return;
      setData({ ...defaultState, ...saved });
      setVolume(saved.settings?.volume ?? 0.72);
      setShuffle(saved.settings?.shuffle ?? false);
      setRepeat(saved.settings?.repeat ?? 'off');
      setCurrentId(saved.currentTrackId || null);
      setProgress(saved.position || 0);
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      window.tempo?.saveState({ ...data, queue: data.queue || [], currentTrackId: currentId, position: progress, settings: { ...data.settings, volume, shuffle, repeat } });
    }, 300);
    return () => clearTimeout(timer);
  }, [data, currentId, progress, volume, shuffle, repeat]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.target?.tagName === 'INPUT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      }
      if (event.code === 'ArrowRight') skip(1);
      if (event.code === 'ArrowLeft') skip(-1);
      if (event.code === 'ArrowUp') setVolume((value) => Math.min(1, value + 0.05));
      if (event.code === 'ArrowDown') setVolume((value) => Math.max(0, value - 0.05));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const tracks = data.tracks || [];
  const currentTrack = tracks.find((track) => track.id === currentId) || null;
  const queue = (data.queue && data.queue.length ? data.queue : tracks).filter((track) => track && track.path);

  const notify = (message) => setToast(message);

  const recordHistory = (track) => {
    setData((previous) => ({
      ...previous,
      history: [track.id, ...previous.history.filter((id) => id !== track.id)].slice(0, 100),
      tracks: previous.tracks.map((item) => item.id === track.id ? { ...item, playCount: (item.playCount || 0) + 1 } : item),
    }));
  };

  const playTrack = (track, trackList = tracks) => {
    if (!track) return;
    setCurrentId(track.id);
    setData((previous) => ({
      ...previous,
      queue: previous.queue?.length ? previous.queue : trackList,
    }));
    recordHistory(track);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    }, 0);
  };

  const togglePlay = () => {
    if (!currentTrack) {
      if (tracks[0]) playTrack(tracks[0]);
      return;
    }
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => notify('This file could not be played'));
    } else {
      audioRef.current.pause();
      setPlaying(false);
    }
  };

  const skip = (direction) => {
    if (!queue.length) return;
    const index = queue.findIndex((track) => track.id === currentId);
    let nextIndex;
    if (shuffle) {
      nextIndex = queue.length > 1 ? (index + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length : 0;
    } else {
      nextIndex = (index + direction + queue.length) % queue.length;
    }
    playTrack(queue[nextIndex], queue);
  };

  useEffect(() => {
    if (currentTrack && data.position > 0 && audioRef.current) {
      audioRef.current.currentTime = Math.min(data.position, currentTrack.duration || data.position);
    }
  }, [currentId]);

  const onEnded = () => {
    if (repeat === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      skip(1);
    }
  };

  const toggleLiked = (trackId) => {
    setData((previous) => {
      const liked = previous.liked.includes(trackId)
        ? previous.liked.filter((id) => id !== trackId)
        : [...previous.liked, trackId];
      return {
        ...previous,
        liked,
        playlists: previous.playlists.map((playlist) =>
          playlist.id === 'liked' ? { ...playlist, trackIds: liked } : playlist
        ),
      };
    });
  };

  const addToQueue = (track) => {
    setData((previous) => ({ ...previous, queue: [...(previous.queue || []), track] }));
    notify(`Added "${track.title}" to queue`);
  };

  const removeQueueTrack = (index) => {
    setData((previous) => ({ ...previous, queue: previous.queue.filter((_, i) => i !== index) }));
  };

  const importFiles = async () => {
    const paths = await window.tempo?.selectFiles();
    if (!paths?.length) return;
    const result = await window.tempo.importPaths(paths);
    if (result) {
      setData((previous) => ({ ...previous, tracks: result.tracks, folders: result.folders }));
      notify(`${result.imported} track${result.imported === 1 ? '' : 's'} imported`);
    }
  };

  const importFolder = async () => {
    const folder = await window.tempo?.selectFolder();
    if (!folder) return;
    const result = await window.tempo.importPaths([folder]);
    if (result) {
      setData((previous) => ({ ...previous, tracks: result.tracks, folders: result.folders }));
      notify(`${result.imported} track${result.imported === 1 ? '' : 's'} imported`);
    }
  };

  const rescan = async () => {
    if (!data.folders?.length) {
      notify('No music folders configured');
      return;
    }
    const result = await window.tempo.importPaths(data.folders);
    setData((previous) => ({ ...previous, tracks: result.tracks, folders: result.folders }));
    notify(`Library rescanned`);
  };

  const onDrop = async (event) => {
    event.preventDefault();
    setDragOver(false);
    const paths = [...event.dataTransfer.files].map((file) => file.path).filter(Boolean);
    if (!paths.length) return;
    const result = await window.tempo?.importPaths(paths);
    if (result) {
      setData((previous) => ({ ...previous, tracks: result.tracks, folders: result.folders }));
      notify(`${result.imported} track${result.imported === 1 ? '' : 's'} imported`);
    }
  };

  const createPlaylist = () => {
    const name = window.prompt('Playlist name');
    if (!name?.trim()) return;
    setData((previous) => ({
      ...previous,
      playlists: [...previous.playlists, { id: `pl-${Date.now()}`, name: name.trim(), description: 'Created by you', trackIds: [], artwork: null }],
    }));
  };

  const renamePlaylist = (playlist) => {
    const name = window.prompt('Rename playlist', playlist.name);
    if (!name?.trim()) return;
    setData((previous) => ({ ...previous, playlists: previous.playlists.map((item) => item.id === playlist.id ? { ...item, name: name.trim() } : item) }));
  };

  const deletePlaylist = (playlist) => {
    if (playlist.id === 'liked') return;
    if (!window.confirm(`Delete "${playlist.name}"?`)) return;
    setData((previous) => ({ ...previous, playlists: previous.playlists.filter((item) => item.id !== playlist.id) }));
  };

  const addTrackToPlaylist = (playlistId, trackId) => {
    setData((previous) => ({
      ...previous,
      playlists: previous.playlists.map((playlist) =>
        playlist.id === playlistId && !playlist.trackIds.includes(trackId)
          ? { ...playlist, trackIds: [...playlist.trackIds, trackId] }
          : playlist
      ),
    }));
    notify('Added to playlist');
  };

  const removeTrackFromPlaylist = (playlistId, trackId) => {
    setData((previous) => ({
      ...previous,
      playlists: previous.playlists.map((playlist) =>
        playlist.id === playlistId ? { ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId) } : playlist
      ),
    }));
  };

  const sortedTracks = useMemo(() => {
    const copy = [...tracks];
    if (sort === 'title') return copy.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'artist') return copy.sort((a, b) => a.artist.localeCompare(b.artist));
    if (sort === 'plays') return copy.sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
    return copy.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  }, [tracks, sort]);

  const artists = useMemo(() => {
    const names = [...new Set(tracks.map((track) => track.artist).filter(Boolean))];
    return names.map((name) => ({ name, tracks: tracks.filter((track) => track.artist === name) }));
  }, [tracks]);

  const albums = useMemo(() => {
    const names = [...new Set(tracks.map((track) => track.album).filter(Boolean))];
    return names.map((name) => ({ name, tracks: tracks.filter((track) => track.album === name), artist: tracks.find((track) => track.album === name)?.artist }));
  }, [tracks]);

  const recentlyPlayed = data.history.map((id) => tracks.find((track) => track.id === id)).filter(Boolean);
  const likedTracks = tracks.filter((track) => data.liked.includes(track.id));

  const searchResults = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return { tracks: [], artists: [], albums: [], playlists: [] };
    return {
      tracks: tracks.filter((track) => [track.title, track.artist, track.album, track.genre].some((value) => value?.toLowerCase().includes(term))),
      artists: artists.filter((artist) => artist.name.toLowerCase().includes(term)),
      albums: albums.filter((album) => album.name.toLowerCase().includes(term)),
      playlists: data.playlists.filter((playlist) => playlist.name.toLowerCase().includes(term)),
    };
  }, [search, tracks, artists, albums, data.playlists]);

  const TrackRow = ({ track, index, showNumber = true, playlistId = null }) => (
    <div className="track-row" onDoubleClick={() => playTrack(track)}>
      <div className="track-index">{showNumber ? (index ?? '-') : <Play size={15} fill="currentColor" />}</div>
      <Cover track={track} size="tiny" />
      <button className="track-main" onClick={() => playTrack(track)}>
        <strong>{track.title}</strong>
        <span>{track.artist}</span>
      </button>
      <div className="track-album">{track.album}</div>
      <button className={`heart-button ${data.liked.includes(track.id) ? 'active' : ''}`} onClick={() => toggleLiked(track.id)} title="Like">
        <Heart size={16} fill={data.liked.includes(track.id) ? 'currentColor' : 'none'} />
      </button>
      <div className="track-duration">{formatTime(track.duration)}</div>
      <div className="track-actions">
        <button title="Add to queue" onClick={() => addToQueue(track)}><ListPlus size={16} /></button>
        {playlistId && <button title="Remove from playlist" onClick={() => removeTrackFromPlaylist(playlistId, track.id)}><Trash2 size={16} /></button>}
        <div className="add-menu">
          <button title="Add to playlist" onClick={() => setPlaylistMenu(playlistMenu === track.id ? null : track.id)}><MoreHorizontal size={18} /></button>
          {playlistMenu === track.id && (
            <div className="context-menu">
              {data.playlists.map((playlist) => (
                <button key={playlist.id} onClick={() => { addTrackToPlaylist(playlist.id, track.id); setPlaylistMenu(null); }}>
                  <Plus size={14} /> {playlist.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const Section = ({ title, action, children }) => (
    <section className="content-section">
      <div className="section-heading"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );

  const EmptyLibrary = () => (
    <div className="empty-state">
      <div className="empty-icon"><Music2 /></div>
      <h3>Your library is ready</h3>
      <p>Import songs or add a folder to start building your collection.</p>
      <div className="empty-actions">
        <button className="primary-button" onClick={importFiles}><Upload size={17} /> Import songs</button>
        <button className="secondary-button" onClick={importFolder}><FolderOpen size={17} /> Add folder</button>
      </div>
    </div>
  );

  const renderHome = () => (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">YOUR MUSIC</p>
          <h1>{getGreeting()}</h1>
        </div>
        <button className="compact-button" onClick={importFolder}><FolderOpen size={16} /> Add music</button>
      </div>
      {!tracks.length ? <EmptyLibrary /> : (
        <>
          <Section title="Jump back in">
            <div className="card-grid">
              {(recentlyPlayed.length ? recentlyPlayed : sortedTracks).slice(0, 6).map((track) => (
                <button className="music-card" key={track.id} onClick={() => playTrack(track)}>
                  <Cover track={track} size="card" />
                  <button className="card-play" onClick={(event) => { event.stopPropagation(); playTrack(track); }}><Play fill="currentColor" size={18} /></button>
                  <strong>{track.title}</strong><span>{track.artist}</span>
                </button>
              ))}
            </div>
          </Section>
          {albums.length > 0 && (
            <Section title="Albums">
              <div className="card-grid wide">
                {albums.slice(0, 6).map((album) => (
                  <button className="music-card" key={album.name} onClick={() => playTrack(album.tracks[0], album.tracks)}>
                    <Cover track={album.tracks[0]} size="card" />
                    <strong>{album.name}</strong><span>{album.artist}</span>
                  </button>
                ))}
              </div>
            </Section>
          )}
          <Section title="Recently added">
            <div className="track-table">{sortedTracks.slice(0, 8).map((track, index) => <TrackRow track={track} index={index + 1} key={track.id} />)}</div>
          </Section>
        </>
      )}
    </>
  );

  const renderSearch = () => (
    <>
      <div className="page-title"><p className="eyebrow">DISCOVER</p><h1>Search</h1></div>
      <div className="search-box large">
        <Search size={20} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="What do you want to listen to?" autoFocus />
        {search && <button onClick={() => setSearch('')}><X size={18} /></button>}
      </div>
      {!search ? (
        <Section title="Browse your library">
          <div className="browse-grid">
            {[['Songs', tracks.length, Music2], ['Artists', artists.length, Mic2], ['Albums', albums.length, Album], ['Playlists', data.playlists.length, ListMusic], ['Genres', new Set(tracks.map((track) => track.genre)).size, Disc3], ['Recently played', recentlyPlayed.length, History]]
              .map(([label, count, Icon]) => (
                <button className="browse-card" key={label} onClick={() => setPage(label === 'Artists' ? 'artists' : label === 'Albums' ? 'albums' : label === 'Playlists' ? 'playlists' : label === 'Recently played' ? 'recent' : 'library')}>
                  <Icon /><strong>{label}</strong><span>{count} items</span>
                </button>
              ))}
          </div>
        </Section>
      ) : (
        <>
          {searchResults.tracks.length > 0 && <Section title="Songs"><div className="track-table">{searchResults.tracks.slice(0, 12).map((track, index) => <TrackRow track={track} index={index + 1} key={track.id} />)}</div></Section>}
          {searchResults.artists.length > 0 && <Section title="Artists"><div className="chip-grid">{searchResults.artists.map((artist) => <button className="artist-card" key={artist.name} onClick={() => setPage('artists')}><div className="artist-avatar">{artist.name.charAt(0)}</div><strong>{artist.name}</strong><span>{artist.tracks.length} songs</span></button>)}</div></Section>}
          {searchResults.albums.length > 0 && <Section title="Albums"><div className="card-grid">{searchResults.albums.map((album) => <button className="music-card" key={album.name} onClick={() => playTrack(album.tracks[0], album.tracks)}><Cover track={album.tracks[0]} size="card" /><strong>{album.name}</strong><span>{album.artist}</span></button>)}</div></Section>}
          {!searchResults.tracks.length && !searchResults.artists.length && !searchResults.albums.length && !searchResults.playlists.length && <div className="empty-search"><Search /><h3>No results for "{search}"</h3><p>Try another title, artist, album, or genre.</p></div>}
        </>
      )}
    </>
  );

  const renderLibrary = () => (
    <>
      <div className="page-title row-title"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Songs</h1></div><button className="compact-button" onClick={importFiles}><Upload size={16} /> Import</button></div>
      {tracks.length ? (
        <>
          <div className="table-toolbar"><button className="round-play" onClick={() => playTrack(sortedTracks[0], sortedTracks)}><Play fill="currentColor" size={21} /></button><div className="sort-control"><SlidersHorizontal size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently added</option><option value="title">Title</option><option value="artist">Artist</option><option value="plays">Most played</option></select></div></div>
          <div className="track-table header"><div>#</div><div>Title</div><div>Album</div><div></div><div><Clock3 size={15} /></div><div></div></div>
          <div className="track-table">{sortedTracks.map((track, index) => <TrackRow track={track} index={index + 1} key={track.id} />)}</div>
        </>
      ) : <EmptyLibrary />}
    </>
  );

  const renderArtists = () => (
    <>
      <div className="page-title"><p className="eyebrow">YOUR COLLECTION</p><h1>Artists</h1></div>
      {artists.length ? <div className="chip-grid">{artists.map((artist) => <button className="artist-card" key={artist.name} onClick={() => playTrack(artist.tracks[0], artist.tracks)}><div className="artist-avatar">{artist.name.charAt(0)}</div><strong>{artist.name}</strong><span>{artist.tracks.length} songs</span></button>)}</div> : <EmptyLibrary />}
    </>
  );

  const renderAlbums = () => (
    <>
      <div className="page-title"><p className="eyebrow">YOUR COLLECTION</p><h1>Albums</h1></div>
      {albums.length ? <div className="card-grid large">{albums.map((album) => <button className="music-card" key={album.name} onClick={() => playTrack(album.tracks[0], album.tracks)}><Cover track={album.tracks[0]} size="card" /><strong>{album.name}</strong><span>{album.artist} · {album.tracks.length} songs</span></button>)}</div> : <EmptyLibrary />}
    </>
  );

  const renderPlaylists = () => (
    <>
      <div className="page-title row-title"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Playlists</h1></div><button className="compact-button" onClick={createPlaylist}><Plus size={16} /> New playlist</button></div>
      <div className="card-grid wide">{data.playlists.map((playlist) => {
        const playlistTracks = playlist.trackIds.map((id) => tracks.find((track) => track.id === id)).filter(Boolean);
        return (
          <div className="playlist-card" key={playlist.id}>
            <button className="playlist-main" onClick={() => {
              if (playlistTracks[0]) playTrack(playlistTracks[0], playlistTracks);
            }}>
              {playlist.artwork ? <img className="cover card" src={playlist.artwork} alt="" /> : playlistTracks[0] ? <Cover track={playlistTracks[0]} size="card" /> : <div className="playlist-placeholder"><ListMusic /></div>}
              <strong>{playlist.name}</strong><span>{playlist.description}</span>
            </button>
            <div className="playlist-actions">
              {playlist.trackIds.length > 0 && <button title="Play" onClick={() => playTrack(playlistTracks[0], playlistTracks)}><Play size={14} fill="currentColor" /></button>}
              {playlist.id !== 'liked' && <><button title="Rename" onClick={() => renamePlaylist(playlist)}>Rename</button><button title="Delete" onClick={() => deletePlaylist(playlist)}><Trash2 size={14} /></button></>}
            </div>
          </div>
        );
      })}</div>
    </>
  );

  const renderPlaylistDetail = (likedOnly = false) => {
    const list = likedOnly ? likedTracks : tracks;
    const title = likedOnly ? 'Liked Songs' : 'Recently Played';
    return (
      <>
        <div className="playlist-hero">
          <div className="playlist-art"><Heart fill="white" /></div>
          <div><p className="eyebrow">PLAYLIST</p><h1>{title}</h1><p>{list.length} songs</p></div>
        </div>
        {list.length ? <><div className="table-toolbar"><button className="round-play" onClick={() => playTrack(list[0], list)}><Play fill="currentColor" size={21} /></button></div><div className="track-table">{list.map((track, index) => <TrackRow track={track} index={index + 1} key={track.id} />)}</div></> : <div className="empty-inline"><Heart /><p>{likedOnly ? 'Songs you like will appear here.' : 'Your listening history is empty.'}</p></div>}
      </>
    );
  };

  const renderLocal = () => (
    <>
      <div className="page-title row-title"><div><p className="eyebrow">DEVICE LIBRARY</p><h1>Local Files</h1></div><div className="button-cluster"><button className="compact-button" onClick={importFiles}><Upload size={16} /> Import</button><button className="secondary-button" onClick={importFolder}><FolderOpen size={16} /> Add folder</button></div></div>
      <Section title="Music folders">
        {data.folders?.length ? <div className="folder-list">{data.folders.map((folder) => <div className="folder-row" key={folder}><FolderOpen size={18} /><span>{folder}</span><button onClick={() => window.tempo.openPath(folder)}>Reveal</button></div>)}</div> : <div className="empty-inline"><FolderOpen /><p>No folders have been added.</p></div>}
      </Section>
      <Section title="Library maintenance"><div className="setting-card row"><div><strong>Scan folders</strong><span>Find newly added and missing music files</span></div><button className="secondary-button" onClick={rescan}><RefreshCw size={15} /> Rescan</button></div><div className="setting-card row"><div><strong>Remove missing files</strong><span>Keep the library limited to files that exist</span></div><button className="secondary-button" onClick={async () => { const state = await window.tempo.removeMissing(); setData(state); notify('Missing files removed'); }}><Trash2 size={15} /> Clean up</button></div></Section>
    </>
  );

  const renderSettings = () => (
    <>
      <div className="page-title"><p className="eyebrow">PREFERENCES</p><h1>Settings</h1></div>
      <Section title="Playback">
        <div className="setting-card row"><div><strong>Default volume</strong><span>Volume used when Tempo starts</span></div><input className="setting-range" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></div>
        <label className="setting-card row"><div><strong>Shuffle</strong><span>Choose random tracks while advancing</span></div><input type="checkbox" checked={shuffle} onChange={(event) => setShuffle(event.target.checked)} /></label>
        <label className="setting-card row"><div><strong>Resume playback</strong><span>Restore the last track and position</span></div><input type="checkbox" checked={data.settings?.resume !== false} onChange={(event) => setData((previous) => ({ ...previous, settings: { ...previous.settings, resume: event.target.checked } }))} /></label>
      </Section>
      <Section title="Appearance"><div className="setting-card row"><div><strong>Theme</strong><span>Tempo uses its dark theme for the best listening experience</span></div><button className="theme-chip active"><Check size={14} /> Dark</button></div></Section>
      <Section title="Data">
        <div className="setting-card row"><div><strong>Backup library</strong><span>Save metadata, playlists, favorites, and settings</span></div><button className="secondary-button" onClick={async () => { const ok = await window.tempo.backup(); if (ok) notify('Library backup created'); }}><Download size={15} /> Backup</button></div>
        <div className="setting-card row"><div><strong>Restore library</strong><span>Replace the current library with a Tempo backup</span></div><button className="secondary-button" onClick={async () => { const restored = await window.tempo.restore(); if (restored) { setData(restored); notify('Library restored'); } }}>Restore</button></div>
      </Section>
      <Section title="Keyboard shortcuts"><div className="shortcut-grid"><div><kbd>Space</kbd><span>Play / pause</span></div><div><kbd>←</kbd><kbd>→</kbd><span>Previous / next</span></div><div><kbd>↑</kbd><kbd>↓</kbd><span>Volume</span></div></div></Section>
      <div className="app-info"><Music2 /><div><strong>Tempo</strong><span>Local music player · Electron + React</span></div></div>
    </>
  );

  const renderContent = () => {
    if (page === 'home') return renderHome();
    if (page === 'search') return renderSearch();
    if (page === 'library') return renderLibrary();
    if (page === 'artists') return renderArtists();
    if (page === 'albums') return renderAlbums();
    if (page === 'playlists') return renderPlaylists();
    if (page === 'liked') return renderPlaylistDetail(true);
    if (page === 'recent') return renderPlaylistDetail(false);
    if (page === 'local') return renderLocal();
    if (page === 'settings') return renderSettings();
    return renderHome();
  };

  return (
    <div className={`app theme-${data.settings?.theme || 'dark'}`} onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={onDrop}>
      {dragOver && <div className="drop-overlay"><Upload /><strong>Drop to add music</strong></div>}
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Disc3 /></div><span>Tempo</span></div>
        <nav>
          {pages.slice(0, 3).map(({ id, label, icon: Icon }) => <button className={page === id ? 'active' : ''} key={id} onClick={() => setPage(id)}><Icon /><span>{label}</span></button>)}
          <div className="nav-label">Your collection</div>
          {pages.slice(3).map(({ id, label, icon: Icon }) => <button className={page === id ? 'active' : ''} key={id} onClick={() => setPage(id)}><Icon /><span>{label}</span></button>)}
        </nav>
        <button className="add-music-sidebar" onClick={importFiles}><Plus /><span>Add music</span></button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="history-controls"><button onClick={() => setPage('home')}><ArrowLeft /></button><button onClick={() => setPage(page === 'search' ? 'home' : 'search')}><Search /></button></div>
          <button className="profile-chip" onClick={() => setPage('settings')}><div>YT</div><ChevronDown size={14} /></button>
        </header>
        <div className="content">{renderContent()}</div>
      </main>

      {currentTrack && (
        <footer className="player">
          <button className="now-playing-track" onClick={() => setNowPlayingOpen(true)}>
            <Cover track={currentTrack} size="player" />
            <div><strong>{currentTrack.title}</strong><span>{currentTrack.artist}</span></div>
          </button>
          <button className={`footer-like ${data.liked.includes(currentTrack.id) ? 'active' : ''}`} onClick={() => toggleLiked(currentTrack.id)}><Heart size={17} fill={data.liked.includes(currentTrack.id) ? 'currentColor' : 'none'} /></button>
          <div className="player-center">
            <div className="transport">
              <button className={shuffle ? 'active' : ''} onClick={() => setShuffle((value) => !value)} title="Shuffle"><Shuffle size={17} /></button>
              <button onClick={() => skip(-1)} title="Previous"><SkipBack size={18} fill="currentColor" /></button>
              <button className="play-button" onClick={togglePlay} title="Play">{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
              <button onClick={() => skip(1)} title="Next"><SkipForward size={18} fill="currentColor" /></button>
              <button className={repeat !== 'off' ? 'active' : ''} onClick={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')} title="Repeat">{repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}</button>
            </div>
            <div className="progress-row"><span>{formatTime(progress)}</span><input type="range" min="0" max={duration || currentTrack.duration || 0} step="0.1" value={progress} onChange={(event) => { const value = Number(event.target.value); setProgress(value); if (audioRef.current) audioRef.current.currentTime = value; }} /><span>{formatTime(duration || currentTrack.duration)}</span></div>
          </div>
          <div className="player-extras">
            <button onClick={() => setQueueOpen(true)} title="Queue"><ListMusic size={18} /></button>
            <button onClick={() => { if (volume > 0) { setPreviousVolume(volume); setVolume(0); } else setVolume(previousVolume || 0.72); }} title="Volume">{volume === 0 ? <VolumeX size={18} /> : volume < 0.5 ? <Volume1 size={18} /> : <Volume2 size={18} />}</button>
            <input className="volume-range" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
          </div>
        </footer>
      )}

      <audio
        ref={audioRef}
        src={currentTrack?.fileUrl}
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={onEnded}
        onError={() => { if (currentTrack) notify(`Could not play "${currentTrack.title}"`); setPlaying(false); }}
      />

      {queueOpen && (
        <div className="drawer-backdrop" onClick={() => setQueueOpen(false)}>
          <aside className="queue-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-heading"><div><p className="eyebrow">PLAYING NEXT</p><h2>Queue</h2></div><button onClick={() => setQueueOpen(false)}><X /></button></div>
            <div className="queue-list">
              {queue.slice(0, 50).map((track, index) => (
                <div className={`queue-row ${track.id === currentId ? 'current' : ''}`} key={`${track.id}-${index}`}><Cover track={track} size="tiny" /><button onClick={() => playTrack(track, queue)}><strong>{track.title}</strong><span>{track.artist}</span></button>{track.id !== currentId && <button onClick={() => removeQueueTrack(index)} title="Remove"><Trash2 size={15} /></button>}</div>
              ))}
              {!queue.length && <div className="empty-inline"><ListMusic /><p>The queue is empty.</p></div>}
            </div>
          </aside>
        </div>
      )}

      {nowPlayingOpen && currentTrack && (
        <div className="now-playing-screen" style={{ '--accent': `hsl(${(currentTrack.title?.length || 1) * 17 % 360} 55% 18%)` }}>
          <button className="now-close" onClick={() => setNowPlayingOpen(false)}><ChevronDown /></button>
          <div className="now-art"><Cover track={currentTrack} size="now" /></div>
          <div className="now-details"><div><p>{currentTrack.album}</p><h1>{currentTrack.title}</h1><h3>{currentTrack.artist}</h3></div><button className={data.liked.includes(currentTrack.id) ? 'active' : ''} onClick={() => toggleLiked(currentTrack.id)}><Heart fill={data.liked.includes(currentTrack.id) ? 'currentColor' : 'none'} /></button></div>
          <div className="now-progress"><input type="range" min="0" max={duration || currentTrack.duration || 0} value={progress} onChange={(event) => { const value = Number(event.target.value); setProgress(value); if (audioRef.current) audioRef.current.currentTime = value; }} /><div><span>{formatTime(progress)}</span><span>{formatTime(duration || currentTrack.duration)}</span></div></div>
          <div className="now-controls"><button onClick={() => setShuffle((value) => !value)} className={shuffle ? 'active' : ''}><Shuffle /></button><button onClick={() => skip(-1)}><SkipBack fill="currentColor" /></button><button className="now-play" onClick={togglePlay}>{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button><button onClick={() => skip(1)}><SkipForward fill="currentColor" /></button><button onClick={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')} className={repeat !== 'off' ? 'active' : ''}>{repeat === 'one' ? <Repeat1 /> : <Repeat />}</button></div>
        </div>
      )}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

createRoot(document.getElementById('root')).render(<App />);
