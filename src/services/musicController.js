import Sound from 'react-native-sound';

Sound.setCategory('Playback');

let currentSound = null;

export const setupPlayer = async () => {
  return true; // No setup needed for react-native-sound
};

export const addTrack = async (songData) => {
  // Stop and release current sound if exists
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
  }

  return new Promise((resolve, reject) => {
    currentSound = new Sound(songData.media_url, null, (error) => {
      if (error) {
        console.log('Failed to load sound', error);
        reject(error);
        return;
      }
      console.log('Sound loaded successfully');
      resolve(currentSound);
    });
  });
};

export const playTrack = async () => {
  if (currentSound) {
    currentSound.play((success) => {
      if (success) {
        console.log('Successfully finished playing');
      } else {
        console.log('Playback failed');
      }
    });
  }
};

export const pauseTrack = async () => {
  if (currentSound) {
    currentSound.pause();
  }
};

export const stopTrack = () => {
  if (currentSound) {
    currentSound.stop();
    currentSound.release();
    currentSound = null;
  }
};

export const getCurrentTime = (callback) => {
  if (currentSound) {
    currentSound.getCurrentTime(callback);
  }
};

export const getDuration = () => {
  if (currentSound) {
    return currentSound.getDuration();
  }
  return 0;
};

export const setVolume = (volume) => {
  if (currentSound) {
    currentSound.setVolume(volume);
  }
};
