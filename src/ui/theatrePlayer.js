const audioFiles = import.meta.glob('../../son/*.m4a', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function createTheatrePlayer() {
  const root = document.querySelector('#theatre-player');
  const audio = root.querySelector('#theatre-audio');
  const trackSelect = root.querySelector('#theatre-track');
  const trackName = root.querySelector('#theatre-track-name');
  const playButton = root.querySelector('#theatre-play');
  const progress = root.querySelector('#theatre-progress');
  const currentTime = root.querySelector('#theatre-current-time');
  const duration = root.querySelector('#theatre-duration');
  const status = root.querySelector('#theatre-status');
  const soundButton = document.querySelector('#sound-button');
  const tracks = Object.entries(audioFiles)
    .map(([path, url]) => {
      const fileName = path.split('/').pop().replace(/\.m4a$/i, '');
      const [artist, title] = fileName.split(/\s{2,}/, 2);
      return {
        artist: artist || 'Artiste inconnu',
        title: (title || artist || fileName).replace(/\s+\([^)]*\)/g, '').trim(),
        url,
      };
    })
    .sort((a, b) => a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title));

  audio.muted = true;

  function updateSoundButton() {
    const label = audio.muted ? 'SON DÉSACTIVÉ' : 'SON ACTIVÉ';
    soundButton.setAttribute('aria-label', label);
    soundButton.querySelector('span:last-child').textContent = label;
  }

  updateSoundButton();

  if (!tracks.length) {
    status.textContent = 'Aucun fichier audio .m4a trouvé dans le dossier du royaume.';
    playButton.disabled = true;
    trackSelect.disabled = true;
    return {
      toggleMute() {
        audio.muted = !audio.muted;
        updateSoundButton();
        return audio.muted;
      },
      stop() {
        audio.pause();
      },
    };
  }

  tracks.forEach((track, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = `${track.artist} — ${track.title}`;
    trackSelect.appendChild(option);
  });

  audio.preload = 'none';

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainder}`;
  }

  function playbackErrorMessage() {
    return audio.error?.code === 4
      ? 'Ce navigateur ne prend pas en charge ce fichier M4A/AAC.'
      : 'La lecture a échoué. Vérifie le fichier audio puis réessaie.';
  }

  function selectTrack(index, autoplay = false) {
    trackSelect.value = String(index);
    const track = tracks[index];
    audio.src = track.url;
    trackName.textContent = `${track.artist} — ${track.title}`;
    progress.value = '0';
    currentTime.textContent = '0:00';
    duration.textContent = '0:00';
    status.textContent = '';
    if (autoplay) {
      audio.play().catch(() => {
        status.textContent = playbackErrorMessage();
      });
    }
  }

  function selectedTrackIndex() {
    return Number(trackSelect.value) || 0;
  }

  trackSelect.addEventListener('change', () => {
    selectTrack(selectedTrackIndex(), !audio.paused);
  });

  playButton.addEventListener('click', async () => {
    if (audio.paused) {
      audio.muted = false;
      updateSoundButton();
      try {
        await audio.play();
        status.textContent = '';
      } catch {
        status.textContent = playbackErrorMessage();
      }
    } else {
      audio.pause();
    }
  });

  root.querySelector('#theatre-previous').addEventListener('click', () => {
    const nextIndex = (selectedTrackIndex() - 1 + tracks.length) % tracks.length;
    selectTrack(nextIndex, !audio.paused);
  });

  root.querySelector('#theatre-next').addEventListener('click', () => {
    const nextIndex = (selectedTrackIndex() + 1) % tracks.length;
    selectTrack(nextIndex, !audio.paused);
  });

  progress.addEventListener('input', () => {
    if (Number.isFinite(audio.duration)) {
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    }
  });

  audio.addEventListener('timeupdate', () => {
    currentTime.textContent = formatTime(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      progress.value = String((audio.currentTime / audio.duration) * 1000);
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    duration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('play', () => {
    playButton.textContent = 'Pause';
    playButton.setAttribute('aria-label', 'Mettre en pause');
    updateSoundButton();
  });

  audio.addEventListener('pause', () => {
    playButton.textContent = 'Lecture';
    playButton.setAttribute('aria-label', 'Lire le morceau');
  });

  audio.addEventListener('ended', () => {
    selectTrack((selectedTrackIndex() + 1) % tracks.length, true);
  });

  audio.addEventListener('error', () => {
    status.textContent = playbackErrorMessage();
  });

  selectTrack(0);

  return {
    toggleMute() {
      audio.muted = !audio.muted;
      updateSoundButton();
      return audio.muted;
    },
    stop() {
      audio.pause();
    },
  };
}
