import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Animated,
  ScrollView,
  Share,
  Alert,
  Modal,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addTrack,
  playTrack,
  pauseTrack,
  stopTrack,
  getCurrentTime,
  getDuration,
} from '../services/musicController';

const {width, height} = Dimensions.get('window');

const PlayerScreen = ({route, navigation}) => {
  const {song, playlist = [], currentIndex = 0} = route.params;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off');
  const [isLiked, setIsLiked] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(currentIndex);
  const [currentPlaylist, setCurrentPlaylist] = useState(playlist);
  const [currentSong, setCurrentSong] = useState(song);

  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;
  const intervalRef = useRef(null);

  useEffect(() => {
    checkIfLiked();
    loadAndPlaySong();
    return () => {
      stopTrack();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 10000,
          useNativeDriver: true,
        }),
      ).start();
    } else {
      spinValue.stopAnimation();
    }
  }, [isPlaying]);

  const checkIfLiked = async () => {
    try {
      const favorites = await AsyncStorage.getItem('favorites');
      if (favorites) {
        const favList = JSON.parse(favorites);
        setIsLiked(favList.some(fav => fav.id === song.id));
      }
    } catch (error) {
      console.error('Error checking favorites:', error);
    }
  };

const loadAndPlaySong = async () => {
  try {
    // Save to AsyncStorage for MiniPlayer
    await AsyncStorage.setItem('currentSong', JSON.stringify(song));
    
    await addTrack(song);
    const songDuration = getDuration();
    setDuration(songDuration);
    await playTrack();
    setIsPlaying(true);

    intervalRef.current = setInterval(() => {
      getCurrentTime((seconds) => {
        setCurrentTime(seconds);
      });
    }, 1000);
  } catch (error) {
    console.error('Error loading song:', error);
    Alert.alert('Error', 'Failed to load the song');
  }
};


  const handlePlayPause = async () => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    if (isPlaying) {
      await pauseTrack();
      setIsPlaying(false);
    } else {
      await playTrack();
      setIsPlaying(true);
    }
  };

  const handleNext = async () => {
    if (currentPlaylist.length <= 1) {
      Alert.alert('No more songs', 'This is the only song in the playlist');
      return;
    }

    let nextIndex = currentSongIndex + 1;
    if (nextIndex >= currentPlaylist.length) {
      nextIndex = 0; // Loop back to start
    }

    const nextSong = currentPlaylist[nextIndex];
    setCurrentSongIndex(nextIndex);
    
    stopTrack();
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    navigation.replace('Player', {song: nextSong, playlist: currentPlaylist});
  };

  const handlePrevious = async () => {
    if (currentTime > 3) {
      // If more than 3 seconds played, restart current song
      setCurrentTime(0);
      return;
    }

    if (currentPlaylist.length <= 1) {
      setCurrentTime(0);
      return;
    }

    let prevIndex = currentSongIndex - 1;
    if (prevIndex < 0) {
      prevIndex = currentPlaylist.length - 1; // Loop to end
    }

    const prevSong = currentPlaylist[prevIndex];
    setCurrentSongIndex(prevIndex);
    
    stopTrack();
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    navigation.replace('Player', {song: prevSong, playlist: currentPlaylist});
  };

  const handleRepeat = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  const toggleLike = async () => {
    try {
      const favorites = await AsyncStorage.getItem('favorites');
      let favList = favorites ? JSON.parse(favorites) : [];

      if (isLiked) {
        // Remove from favorites
        favList = favList.filter(fav => fav.id !== song.id);
        setIsLiked(false);
      } else {
        // Add to favorites
        favList.unshift(song);
        setIsLiked(true);
      }

      await AsyncStorage.setItem('favorites', JSON.stringify(favList));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this song: ${song.song || song.title} by ${song.primary_artists || song.artist}\n${song.perma_url || ''}`,
        title: song.song || song.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDownload = () => {
    Alert.alert(
      'Download Song',
      'Download feature coming soon!',
      [{text: 'OK'}]
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={['#1a1a2e', '#16213e', '#0f3460', '#533483']}
      style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.iconButton}>
            <Icon name="chevron-down" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Now Playing</Text>
            <Text style={styles.headerSubtitle}>
              {currentPlaylist.length > 1 ? `${currentSongIndex + 1} of ${currentPlaylist.length}` : 'Single Track'}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => setShowMenu(true)}>
            <Icon name="ellipsis-vertical" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Artwork with Animation */}
        <View style={styles.artworkSection}>
          <View style={styles.artworkContainer}>
            <Animated.View
              style={[
                styles.artworkWrapper,
                {
                  transform: [{rotate: spin}, {scale: scaleValue}],
                },
              ]}>
              <Image
                source={{uri: song.image}}
                style={styles.artwork}
                resizeMode="cover"
              />
            </Animated.View>
            <View style={styles.vinylCenter} />
          </View>
        </View>

        {/* Song Info */}
        <View style={styles.infoSection}>
          <View style={styles.songInfoRow}>
            <View style={styles.songInfo}>
              <Text style={styles.songTitle} numberOfLines={2}>
                {song.song || song.title || 'Unknown Song'}
              </Text>
              <Text style={styles.artistName} numberOfLines={1}>
                {song.primary_artists || song.artist || 'Unknown Artist'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.likeButton}
              onPress={toggleLike}>
              <Icon
                name={isLiked ? 'heart' : 'heart-outline'}
                size={28}
                color={isLiked ? '#1DB954' : '#fff'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={duration}
            value={currentTime}
            onSlidingComplete={(value) => {
              setCurrentTime(value);
            }}
            minimumTrackTintColor="#1DB954"
            maximumTrackTintColor="rgba(255,255,255,0.2)"
            thumbTintColor="#fff"
          />
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controlsSection}>
          <TouchableOpacity
            onPress={() => setIsShuffle(!isShuffle)}
            style={styles.controlButton}>
            <Icon
              name="shuffle"
              size={24}
              color={isShuffle ? '#1DB954' : 'rgba(255,255,255,0.6)'}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handlePrevious}>
            <Icon name="play-skip-back" size={32} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.playButtonLarge}
            onPress={handlePlayPause}>
            <LinearGradient
              colors={['#1DB954', '#1ed760']}
              style={styles.playGradient}>
              <Icon name={isPlaying ? 'pause' : 'play'} size={40} color="#000" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.controlButton}
            onPress={handleNext}>
            <Icon name="play-skip-forward" size={32} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRepeat}
            style={styles.controlButton}>
            <Icon
              name="repeat"
              size={24}
              color={repeatMode === 'off' ? 'rgba(255,255,255,0.6)' : '#1DB954'}
            />
            {repeatMode === 'one' && (
              <View style={styles.repeatOneBadge}>
                <Text style={styles.repeatOneText}>1</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={styles.bottomButton}
            onPress={handleShare}>
            <Icon name="share-social-outline" size={24} color="#fff" />
            <Text style={styles.bottomButtonText}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomButton}
            onPress={() => setShowLyrics(!showLyrics)}>
            <Icon name="musical-notes-outline" size={24} color="#fff" />
            <Text style={styles.bottomButtonText}>Lyrics</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomButton}>
            <Icon name="list-outline" size={24} color="#fff" />
            <Text style={styles.bottomButtonText}>Queue</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.bottomButton}
            onPress={handleDownload}>
            <Icon name="download-outline" size={24} color="#fff" />
            <Text style={styles.bottomButtonText}>Download</Text>
          </TouchableOpacity>
        </View>

        {/* Lyrics Section */}
        {showLyrics && (
          <View style={styles.lyricsSection}>
            <Text style={styles.lyricsTitle}>Lyrics</Text>
            <Text style={styles.lyricsText}>
              Lyrics not available for this song
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}>
          <View style={styles.menuContainer}>
            <View style={styles.menuHeader}>
              <Image source={{uri: song.image}} style={styles.menuImage} />
              <View style={styles.menuInfo}>
                <Text style={styles.menuTitle} numberOfLines={1}>
                  {song.song || song.title}
                </Text>
                <Text style={styles.menuArtist} numberOfLines={1}>
                  {song.primary_artists || song.artist}
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.menuItem} onPress={toggleLike}>
              <Icon
                name={isLiked ? 'heart' : 'heart-outline'}
                size={24}
                color={isLiked ? '#1DB954' : '#fff'}
              />
              <Text style={styles.menuText}>
                {isLiked ? 'Remove from Favorites' : 'Add to Favorites'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleShare}>
              <Icon name="share-social-outline" size={24} color="#fff" />
              <Text style={styles.menuText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleDownload}>
              <Icon name="download-outline" size={24} color="#fff" />
              <Text style={styles.menuText}>Download</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Icon name="add-circle-outline" size={24} color="#fff" />
              <Text style={styles.menuText}>Add to Playlist</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Icon name="information-circle-outline" size={24} color="#fff" />
              <Text style={styles.menuText}>Song Info</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, styles.cancelButton]}
              onPress={() => setShowMenu(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  artworkSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  artworkContainer: {
    position: 'relative',
  },
  artworkWrapper: {
    width: width - 80,
    height: width - 80,
    borderRadius: (width - 80) / 2,
    overflow: 'hidden',
    backgroundColor: '#000',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  vinylCenter: {
    position: 'absolute',
    top: '48%',
    left: '42%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1a1a2e',
    transform: [{translateX: -30}, {translateY: -30}],
    borderWidth: 2,
    borderColor: '#fff',
  },
  infoSection: {
    paddingHorizontal: 30,
    marginBottom: 20,
  },
  songInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  songInfo: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  artistName: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginTop: 6,
  },
  likeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSection: {
    paddingHorizontal: 30,
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  controlsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  controlButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  playButtonLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    elevation: 10,
    shadowColor: '#1DB954',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  playGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatOneText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  bottomButton: {
    alignItems: 'center',
  },
  bottomButtonText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 4,
  },
  lyricsSection: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  lyricsTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  lyricsText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    lineHeight: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  menuContainer: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 30,
  },
  menuHeader: {
    flexDirection: 'row',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  menuImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
  },
  menuInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  menuTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuArtist: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  menuText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 16,
  },
  cancelButton: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
  },
  cancelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default PlayerScreen;
