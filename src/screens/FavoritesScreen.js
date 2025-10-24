import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FavoritesScreen = ({navigation}) => {
  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('recent'); // recent, name, artist

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const favs = await AsyncStorage.getItem('favorites');
      if (favs) {
        setFavorites(JSON.parse(favs));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const removeFavorite = async (itemId) => {
    Alert.alert(
      'Remove from Favorites',
      'Are you sure you want to remove this song?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const newFavorites = favorites.filter((item) => item.id !== itemId);
            setFavorites(newFavorites);
            await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
          },
        },
      ],
    );
  };

  const renderSongItem = ({item, index}) => (
    <TouchableOpacity
      style={styles.songCard}
      onPress={() => navigation.navigate('Player', {song: item})}>
      <View style={styles.indexContainer}>
        <Text style={styles.indexText}>{index + 1}</Text>
      </View>
      <Image source={{uri: item.image}} style={styles.artwork} />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.song || item.title}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {item.primary_artists || item.artist}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.heartButton}
        onPress={() => removeFavorite(item.id)}>
        <Icon name="heart" size={24} color="#1DB954" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Liked Songs</Text>
        <TouchableOpacity>
          <Icon name="ellipsis-horizontal" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="heart-outline" size={80} color="#666" />
          <Text style={styles.emptyText}>No liked songs yet</Text>
          <Text style={styles.emptySubtext}>
            Songs you like will appear here
          </Text>
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => navigation.navigate('Search')}>
            <LinearGradient
              colors={['#1DB954', '#1ed760']}
              style={styles.exploreGradient}>
              <Text style={styles.exploreText}>Explore Music</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Stats Bar */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{favorites.length}</Text>
              <Text style={styles.statLabel}>Songs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {Math.floor((favorites.length * 3.5) / 60)}h {Math.floor((favorites.length * 3.5) % 60)}m
              </Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionBar}>
            <TouchableOpacity style={styles.playAllButton}>
              <LinearGradient
                colors={['#1DB954', '#1ed760']}
                style={styles.playAllGradient}>
                <Icon name="play" size={24} color="#fff" />
                <Text style={styles.playAllText}>Play All</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shuffleButton}>
              <Icon name="shuffle" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Songs List */}
          <FlatList
            data={favorites}
            renderItem={renderSongItem}
            keyExtractor={(item, index) => item.id || index.toString()}
            contentContainerStyle={styles.listContainer}
          />
        </>
      )}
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
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  statsBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  playAllButton: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginRight: 12,
  },
  playAllGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playAllText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  shuffleButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
  },
  indexContainer: {
    width: 30,
    alignItems: 'center',
  },
  indexText: {
    color: '#b3b3b3',
    fontSize: 16,
    fontWeight: '600',
  },
  artwork: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginLeft: 8,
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
  heartButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
  },
  emptySubtext: {
    color: '#b3b3b3',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  exploreButton: {
    marginTop: 30,
    borderRadius: 25,
    overflow: 'hidden',
  },
  exploreGradient: {
    paddingVertical: 16,
    paddingHorizontal: 40,
  },
  exploreText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FavoritesScreen;
