import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';

const SimpleMiniPlayer = () => {
  const navigation = useNavigation(); // Use navigation hook
  const [currentSong, setCurrentSong] = React.useState(null);

  React.useEffect(() => {
    loadCurrentSong();
    
    // Optional: Listen for changes to update when new song plays
    const interval = setInterval(loadCurrentSong, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadCurrentSong = async () => {
    try {
      const song = await AsyncStorage.getItem('currentSong');
      if (song) {
        setCurrentSong(JSON.parse(song));
      }
    } catch (error) {
      console.log('Error loading current song:', error);
    }
  };

  if (!currentSong) return null;

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Player', {song: currentSong})}
      activeOpacity={0.9}
      style={styles.container}>
      <LinearGradient
        colors={['rgba(26,26,46,0.98)', 'rgba(22,33,62,0.98)']}
        style={styles.gradient}>
        <View style={styles.progressBar} />
        <View style={styles.content}>
          <Image source={{uri: currentSong.image}} style={styles.artwork} />
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>
              {currentSong.song || currentSong.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentSong.primary_artists || currentSong.artist}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.playButton}
            onPress={(e) => {
              e.stopPropagation(); // Prevent parent onPress
              // Handle play/pause
            }}>
            <Icon name="play" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 70,
    left: 8,
    right: 8,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  gradient: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  progressBar: {
    height: 3,
    width: '45%',
    backgroundColor: '#1DB954',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  artwork: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  artist: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    marginTop: 2,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

export default SimpleMiniPlayer;
