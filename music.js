/* ==========================================================================
   between us — Persistent Mini Music Player (IndexedDB + HTML5 Audio)
   Lets Mg❤️ & Ma❤️ upload songs from their phone and keeps them saved offline!
   ========================================================================== */

(function () {
  'use strict';

  const DB_NAME = 'between_us_music_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'tracks';
  const LAST_TRACK_KEY = 'between_us_last_track_id';
  const LOOP_ONE_KEY = 'between_us_music_loop_one';

  function openMusicDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllTracks() {
    try {
      const db = await openMusicDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          const list = req.result || [];
          list.sort((a, b) => a.addedAt - b.addedAt);
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function saveTrackRecord(record) {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteTrackRecord(id) {
    const db = await openMusicDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function cleanTrackName(filename) {
    return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Our Song';
  }

  function formatSeconds(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  window.createMusicController = function createMusicController(callbacks) {
    const audio = new Audio();
    audio.preload = 'metadata';

    let tracks = [];
    let currentIndex = -1;
    let currentObjectUrl = null;
    let isPlaying = false;
    let loopOne = localStorage.getItem(LOOP_ONE_KEY) !== 'false'; // default repeat song

    function notify() {
      callbacks.onStateChange({
        tracks,
        currentTrack: currentIndex >= 0 ? tracks[currentIndex] : null,
        currentIndex,
        isPlaying,
        loopOne,
        currentTime: audio.currentTime || 0,
        duration: audio.duration || 0,
        formatSeconds
      });
    }

    function loadTrackAt(index, autoPlay = false) {
      if (tracks.length === 0) {
        if (currentObjectUrl) {
          URL.revokeObjectURL(currentObjectUrl);
          currentObjectUrl = null;
        }
        audio.pause();
        audio.removeAttribute('src');
        currentIndex = -1;
        isPlaying = false;
        notify();
        return;
      }

      const safeIdx = ((index % tracks.length) + tracks.length) % tracks.length;
      const track = tracks[safeIdx];
      currentIndex = safeIdx;
      localStorage.setItem(LAST_TRACK_KEY, track.id);

      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
      }
      currentObjectUrl = URL.createObjectURL(track.blob);
      audio.src = currentObjectUrl;
      audio.load();

      if (autoPlay) {
        audio.play().then(() => {
          isPlaying = true;
          notify();
        }).catch(() => {
          isPlaying = false;
          notify();
        });
      } else {
        isPlaying = false;
        notify();
      }
    }

    audio.addEventListener('timeupdate', notify);
    audio.addEventListener('loadedmetadata', notify);
    audio.addEventListener('play', () => {
      isPlaying = true;
      notify();
    });
    audio.addEventListener('pause', () => {
      isPlaying = false;
      notify();
    });
    audio.addEventListener('ended', () => {
      if (loopOne || tracks.length === 1) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (tracks.length > 1) {
        loadTrackAt(currentIndex + 1, true);
      }
    });

    async function init() {
      tracks = await getAllTracks();
      if (tracks.length > 0) {
        const savedId = localStorage.getItem(LAST_TRACK_KEY);
        const foundIdx = tracks.findIndex((t) => t.id === savedId);
        loadTrackAt(foundIdx >= 0 ? foundIdx : 0, false);
      } else {
        notify();
      }
    }

    async function addFiles(fileList) {
      if (!fileList || fileList.length === 0) return false;
      let lastAddedId = null;
      for (const file of Array.from(fileList)) {
        const id = `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const record = {
          id,
          name: cleanTrackName(file.name),
          mime: file.type || 'audio/mpeg',
          blob: file,
          addedAt: Date.now()
        };
        await saveTrackRecord(record);
        lastAddedId = id;
      }
      tracks = await getAllTracks();
      const newIdx = tracks.findIndex((t) => t.id === lastAddedId);
      loadTrackAt(newIdx >= 0 ? newIdx : tracks.length - 1, true);
      return true;
    }

    async function removeTrack(id) {
      const wasCurrent = currentIndex >= 0 && tracks[currentIndex] && tracks[currentIndex].id === id;
      await deleteTrackRecord(id);
      tracks = await getAllTracks();
      if (tracks.length === 0) {
        loadTrackAt(-1, false);
      } else if (wasCurrent) {
        loadTrackAt(Math.min(currentIndex, tracks.length - 1), false);
      } else {
        const currId = localStorage.getItem(LAST_TRACK_KEY);
        currentIndex = Math.max(0, tracks.findIndex((t) => t.id === currId));
        notify();
      }
    }

    function togglePlay() {
      if (tracks.length === 0) return false;
      if (currentIndex < 0) {
        loadTrackAt(0, true);
        return true;
      }
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
      return true;
    }

    function nextTrack() {
      if (tracks.length === 0) return;
      loadTrackAt(currentIndex + 1, isPlaying);
    }

    function selectTrack(index) {
      loadTrackAt(index, true);
    }

    function seekToRatio(ratio) {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      audio.currentTime = Math.max(0, Math.min(audio.duration, ratio * audio.duration));
      notify();
    }

    function toggleLoopMode() {
      loopOne = !loopOne;
      localStorage.setItem(LOOP_ONE_KEY, String(loopOne));
      notify();
      return loopOne;
    }

    return {
      init,
      addFiles,
      removeTrack,
      togglePlay,
      nextTrack,
      selectTrack,
      seekToRatio,
      toggleLoopMode,
      hasTracks: () => tracks.length > 0
    };
  };
})();
