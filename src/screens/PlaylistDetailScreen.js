import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PlaylistDetailScreen = ({route, navigation}) => {
  const {playlist} = route.params;
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isShuffleOn, setIsShuffleOn] = useState(false);

  useEffect(() => {
    loadSongs();
  }, []);

  const loadSongs = () => {
    if (playlist.songs && playlist.songs.length > 0) {
      setSongs(playlist.songs);
    }
  };

  const handlePlayAll = async () => {
    if (songs.length > 0) {
      const firstSong = songs[0];
      await saveSongToRecent(firstSong);
      navigation.navigate('Player', {
        song: firstSong,
        playlist: songs,
      });
    }
  };

  const handleShuffle = async () => {
    if (songs.length > 0) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5);
      const firstSong = shuffled[0];
      await saveSongToRecent(firstSong);
      navigation.navigate('Player', {
        song: firstSong,
        playlist: shuffled,
      });
    }
  };

  const handleSongPress = async (song, index) => {
    await saveSongToRecent(song);
    navigation.navigate('Player', {
      song,
      playlist: songs,
      currentIndex: index,
    });
  };

  const saveSongToRecent = async (song) => {
    try {
      let recent = await AsyncStorage.getItem('recentlyPlayed');
      recent = recent ? JSON.parse(recent) : [];
      recent = recent.filter(item => item.id !== song.id);
      recent.unshift(song);
      recent = recent.slice(0, 20);
      
      await AsyncStorage.setItem('recentlyPlayed', JSON.stringify(recent));
      await AsyncStorage.setItem('currentSong', JSON.stringify(song));
    } catch (error) {
      console.error('Error saving recently played:', error);
    }
  };

  const renderSongItem = ({item, index}) => (
    <TouchableOpacity
      style={styles.songCard}
      onPress={() => handleSongPress(item, index)}>
      <Text style={styles.songIndex}>{index + 1}</Text>
      <Image source={{uri: item.image}} style={styles.songImage} />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.song || item.title}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {item.primary_artists || item.artist}
        </Text>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Icon name="ellipsis-vertical" size={20} color="#888" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {playlist.name}
          </Text>
          <TouchableOpacity style={styles.sortButton}>
            <Text style={styles.sortText}>Sort</Text>
          </TouchableOpacity>
        </View>

        {/* Search in Playlist */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Icon name="search" size={20} color="#888" />
            <Text style={styles.searchPlaceholder}>Find in playlist</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Playlist Header */}
          <View style={styles.playlistHeader}>
            <Image
              source={{uri: playlist.image}}
              style={styles.playlistImage}
            />
            <Text style={styles.playlistName}>{playlist.name}</Text>
            <Text style={styles.playlistDescription} numberOfLines={2}>
              {playlist.description ||
                `Listen to the best of ${playlist.name.toLowerCase()}`}
            </Text>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Icon name="person-outline" size={16} color="#b3b3b3" />
                <Text style={styles.statText}>Indian Playlists</Text>
              </View>
              <Text style={styles.statDot}>•</Text>
              <Text style={styles.statText}>
                {songs.length} songs, {Math.floor(songs.length * 3.5)} min
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionButton}>
              <Icon name="checkmark-circle-outline" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Icon name="download-outline" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Icon name="ellipsis-horizontal" size={28} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.playButtons}>
              <TouchableOpacity
                style={styles.shuffleButton}
                onPress={handleShuffle}>
                <Icon name="shuffle" size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.playButton}
                onPress={handlePlayAll}>
                <Icon name="play" size={32} color="#000" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Songs List */}
          <View style={styles.songsList}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1DB954" />
              </View>
            ) : (
              <FlatList
                data={songs}
                renderItem={renderSongItem}
                keyExtractor={(item, index) => `song-${index}`}
                scrollEnabled={false}
              />
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginHorizontal: 12,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  sortText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 45,
  },
  searchPlaceholder: {
    color: '#888',
    fontSize: 16,
    marginLeft: 12,
  },
  playlistHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  playlistImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
  },
  playlistName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  playlistDescription: {
    fontSize: 14,
    color: '#b3b3b3',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    color: '#b3b3b3',
    fontSize: 12,
    marginLeft: 4,
  },
  statDot: {
    color: '#b3b3b3',
    marginHorizontal: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  playButtons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  shuffleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
  },
  songsList: {
    paddingHorizontal: 16,
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  songIndex: {
    width: 24,
    color: '#b3b3b3',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  songImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginLeft: 12,
    backgroundColor: '#1a1a2e',
  },
  songInfo: {
    flex: 1,
    marginLeft: 12,
  },
  songTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  artistName: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  moreButton: {
    padding: 8,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
});

export default PlaylistDetailScreen;
