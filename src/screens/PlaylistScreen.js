import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {searchSongs} from '../services/api';

const PlaylistScreen = ({navigation}) => {
  const [activeTab, setActiveTab] = useState('playlists');
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Featured Playlists with JioSaavn queries
  const defaultPlaylists = [
    {
      id: 'p1',
      name: 'Top 50 India',
      description: 'Most played songs this week',
      query: 'top 50 india',
      songCount: 50,
    },
    {
      id: 'p2',
      name: 'Bollywood Top Hits',
      description: 'Latest Bollywood chartbusters',
      query: 'bollywood',
      songCount: 40,
    },
    {
      id: 'p3',
      name: 'Punjabi 101',
      description: 'Essential Punjabi tracks',
      query: 'punjabi top songs',
      songCount: 30,
    },
    {
      id: 'p4',
      name: 'Romantic Hits',
      description: 'Love songs for every mood',
      query: 'romantic hindi songs',
      songCount: 35,
    },
    {
      id: 'p5',
      name: 'Arijit Singh Essentials',
      description: 'The voice of romance',
      query: 'arijit singh best',
      songCount: 45,
    },
    {
      id: 'p6',
      name: 'Party Anthems',
      description: 'Get your groove on',
      query: 'party songs',
      songCount: 25,
    },
    {
      id: 'p7',
      name: 'Devotional Hits',
      description: 'Spiritual and devotional',
      query: 'devotional songs',
      songCount: 30,
    },
    {
      id: 'p8',
      name: '90s Bollywood',
      description: 'Nostalgic classics',
      query: '90s hindi songs',
      songCount: 40,
    },
  ];

  // Album suggestions
  const albumSuggestions = [
    {
      id: 'a1',
      name: 'Latest Albums',
      query: 'new hindi albums',
    },
    {
      id: 'a2',
      name: 'Bollywood Albums',
      query: 'bollywood albums',
    },
    {
      id: 'a3',
      name: 'Punjabi Albums',
      query: 'punjabi albums',
    },
    {
      id: 'a4',
      name: 'Tamil Albums',
      query: 'tamil albums',
    },
  ];

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'playlists') {
        await loadPlaylists();
      } else if (activeTab === 'albums') {
        await loadAlbums();
      } else if (activeTab === 'downloads') {
        await loadDownloads();
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoading(false);
  };

  const loadPlaylists = async () => {
    try {
      // Load user created playlists from AsyncStorage
      const stored = await AsyncStorage.getItem('userPlaylists');
      if (stored) {
        setUserPlaylists(JSON.parse(stored));
      }

      // Load featured playlists with actual songs
      const playlistsWithImages = await Promise.all(
        defaultPlaylists.slice(0, 6).map(async (playlist) => {
          try {
            const result = await searchSongs(playlist.query);
            const songs = Array.isArray(result) ? result : [result];
            return {
              ...playlist,
              image: songs[0]?.image || 'https://via.placeholder.com/150',
              songs: songs.slice(0, 20),
            };
          } catch (error) {
            return {
              ...playlist,
              image: 'https://via.placeholder.com/150',
              songs: [],
            };
          }
        })
      );

      setFeaturedPlaylists(playlistsWithImages);
    } catch (error) {
      console.error('Error loading playlists:', error);
    }
  };

  const loadAlbums = async () => {
    try {
      const albumsWithData = await Promise.all(
        albumSuggestions.map(async (album) => {
          try {
            const result = await searchSongs(album.query);
            const songs = Array.isArray(result) ? result : [result];
            return {
              ...album,
              image: songs[0]?.image,
              artist: songs[0]?.primary_artists,
              songs: songs,
            };
          } catch (error) {
            return album;
          }
        })
      );

      setAlbums(albumsWithData);
    } catch (error) {
      console.error('Error loading albums:', error);
    }
  };

  const loadDownloads = async () => {
    try {
      const stored = await AsyncStorage.getItem('downloadedSongs');
      if (stored) {
        setDownloads(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading downloads:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

const handlePlaylistPress = (playlist) => {
  navigation.navigate('PlaylistDetail', {playlist});
};


  const createNewPlaylist = async () => {
    // You can implement a modal here for creating playlists
    const newPlaylist = {
      id: Date.now().toString(),
      name: 'My Playlist #' + (userPlaylists.length + 1),
      songs: [],
      createdAt: new Date().toISOString(),
    };

    const updated = [...userPlaylists, newPlaylist];
    await AsyncStorage.setItem('userPlaylists', JSON.stringify(updated));
    setUserPlaylists(updated);
  };

  const renderPlaylistCard = ({item}) => (
    <TouchableOpacity
      style={styles.playlistCard}
      onPress={() => handlePlaylistPress(item)}>
      {item.image ? (
        <Image source={{uri: item.image}} style={styles.playlistImage} />
      ) : (
        <View style={[styles.playlistImage, styles.placeholderImage]}>
          <Icon name="musical-notes" size={40} color="#666" />
        </View>
      )}
      <View style={styles.playlistInfo}>
        <Text style={styles.playlistName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.playlistDesc} numberOfLines={1}>
          {item.description || `${item.songCount || item.songs?.length || 0} songs`}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderAlbumCard = ({item}) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() => {
        if (item.songs && item.songs.length > 0) {
          navigation.navigate('Player', {
            song: item.songs[0],
            playlist: item.songs,
          });
        }
      }}>
      {item.image ? (
        <Image source={{uri: item.image}} style={styles.albumImage} />
      ) : (
        <View style={[styles.albumImage, styles.placeholderImage]}>
          <Icon name="disc" size={40} color="#666" />
        </View>
      )}
      <Text style={styles.albumName} numberOfLines={2}>
        {item.name}
      </Text>
      {item.artist && (
        <Text style={styles.albumArtist} numberOfLines={1}>
          {item.artist}
        </Text>
      )}
    </TouchableOpacity>
  );

  const renderDownloadCard = ({item}) => (
    <TouchableOpacity
      style={styles.downloadCard}
      onPress={() => navigation.navigate('Player', {song: item})}>
      <Image source={{uri: item.image}} style={styles.downloadImage} />
      <View style={styles.downloadInfo}>
        <Text style={styles.downloadName} numberOfLines={1}>
          {item.song || item.title}
        </Text>
        <Text style={styles.downloadArtist} numberOfLines={1}>
          {item.primary_artists || item.artist}
        </Text>
      </View>
      <Icon name="checkmark-circle" size={24} color="#1DB954" />
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Library</Text>
        <TouchableOpacity onPress={createNewPlaylist}>
          <Icon name="add-circle-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'playlists' && styles.activeTab]}
          onPress={() => setActiveTab('playlists')}>
          <Text style={[styles.tabText, activeTab === 'playlists' && styles.activeTabText]}>
            Playlists
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'albums' && styles.activeTab]}
          onPress={() => setActiveTab('albums')}>
          <Text style={[styles.tabText, activeTab === 'albums' && styles.activeTabText]}>
            Albums
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'downloads' && styles.activeTab]}
          onPress={() => setActiveTab('downloads')}>
          <Text style={[styles.tabText, activeTab === 'downloads' && styles.activeTabText]}>
            Downloads
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
            colors={['#1DB954']}
          />
        }>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1DB954" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : (
          <>
            {/* Playlists Tab */}
            {activeTab === 'playlists' && (
              <View style={styles.content}>
                {/* User Playlists */}
                {userPlaylists.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Your Playlists</Text>
                    <FlatList
                      data={userPlaylists}
                      renderItem={renderPlaylistCard}
                      keyExtractor={(item) => item.id}
                      numColumns={2}
                      scrollEnabled={false}
                      columnWrapperStyle={styles.playlistRow}
                    />
                  </View>
                )}

                {/* Featured Playlists */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    {userPlaylists.length > 0 ? 'Featured Playlists' : 'Playlists for You'}
                  </Text>
                  <FlatList
                    data={featuredPlaylists}
                    renderItem={renderPlaylistCard}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    scrollEnabled={false}
                    columnWrapperStyle={styles.playlistRow}
                  />
                </View>

                {/* Remaining Default Playlists */}
                {defaultPlaylists.length > 6 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>More Playlists</Text>
                    {defaultPlaylists.slice(6).map((item) => (
                      <TouchableOpacity
                        key={item.id}
                        style={styles.listItem}
                        onPress={async () => {
                          try {
                            const result = await searchSongs(item.query);
                            const songs = Array.isArray(result) ? result : [result];
                            if (songs.length > 0) {
                              navigation.navigate('Player', {
                                song: songs[0],
                                playlist: songs,
                              });
                            }
                          } catch (error) {
                            console.error('Error loading playlist:', error);
                          }
                        }}>
                        <View style={styles.listIconContainer}>
                          <Icon name="list" size={24} color="#1DB954" />
                        </View>
                        <View style={styles.listInfo}>
                          <Text style={styles.listName}>{item.name}</Text>
                          <Text style={styles.listDesc}>{item.description}</Text>
                        </View>
                        <Icon name="chevron-forward" size={24} color="#666" />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Create Playlist Button */}
                <TouchableOpacity style={styles.createButton} onPress={createNewPlaylist}>
                  <LinearGradient
                    colors={['#1DB954', '#1ed760']}
                    style={styles.createGradient}>
                    <Icon name="add" size={24} color="#fff" />
                    <Text style={styles.createText}>Create New Playlist</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}

            {/* Albums Tab */}
            {activeTab === 'albums' && (
              <View style={styles.content}>
                {albums.length > 0 ? (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Popular Albums</Text>
                    <FlatList
                      data={albums}
                      renderItem={renderAlbumCard}
                      keyExtractor={(item) => item.id}
                      numColumns={2}
                      scrollEnabled={false}
                      columnWrapperStyle={styles.playlistRow}
                    />
                  </View>
                ) : (
                  <View style={styles.emptyContainer}>
                    <Icon name="albums-outline" size={64} color="#666" />
                    <Text style={styles.emptyText}>No albums yet</Text>
                    <Text style={styles.emptySubtext}>
                      Albums you save will appear here
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Downloads Tab */}
            {activeTab === 'downloads' && (
              <View style={styles.content}>
                {downloads.length > 0 ? (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Downloaded Songs</Text>
                    <FlatList
                      data={downloads}
                      renderItem={renderDownloadCard}
                      keyExtractor={(item) => item.id}
                      scrollEnabled={false}
                    />
                  </View>
                ) : (
                  <View style={styles.emptyContainer}>
                    <Icon name="download-outline" size={64} color="#666" />
                    <Text style={styles.emptyText}>No downloads yet</Text>
                    <Text style={styles.emptySubtext}>
                      💡 Download songs for offline listening
                    </Text>
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  activeTab: {
    backgroundColor: '#1DB954',
  },
  tabText: {
    color: '#b3b3b3',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
  },
  loadingText: {
    color: '#b3b3b3',
    fontSize: 16,
    marginTop: 12,
  },
  
  // Playlists
  playlistRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  playlistCard: {
    width: '48%',
    marginBottom: 8,
  },
  playlistImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  playlistInfo: {
    marginTop: 8,
  },
  playlistName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  playlistDesc: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 4,
  },
  
  // List Items
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  listIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(29, 185, 84, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listInfo: {
    flex: 1,
    marginLeft: 12,
  },
  listName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listDesc: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  
  // Albums
  albumCard: {
    width: '48%',
    marginBottom: 16,
  },
  albumImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
  },
  albumName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    lineHeight: 18,
  },
  albumArtist: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 4,
  },
  
  // Downloads
  downloadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  downloadImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#1a1a2e',
  },
  downloadInfo: {
    flex: 1,
    marginLeft: 12,
  },
  downloadName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  downloadArtist: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  
  // Create Button
  createButton: {
    marginTop: 20,
    marginBottom: 40,
    borderRadius: 12,
    overflow: 'hidden',
  },
  createGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  createText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  
  // Empty State
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
  },
  emptyText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default PlaylistScreen;
