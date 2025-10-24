import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {searchSongs, getPlaylist} from '../services/api';

const SearchScreen = ({navigation, route}) => {
  const [query, setQuery] = useState(route?.params?.query || '');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const searchTimeout = useRef(null);

  const popularSearches = [
    {
      id: '1',
      name: 'Trending Now',
      icon: '🔥',
      query: 'trending',
      color: ['#FF6B9D', '#C44569'],
    },
    {
      id: '2',
      name: 'Top Bollywood',
      icon: '🎬',
      query: 'bollywood hits',
      color: ['#4FACFE', '#00F2FE'],
    },
    {
      id: '3',
      name: 'Punjabi Hits',
      icon: '🎉',
      query: 'punjabi songs',
      color: ['#FA709A', '#FEE140'],
    },
    {
      id: '4',
      name: 'Romantic',
      icon: '❤️',
      query: 'romantic songs',
      color: ['#FFB75E', '#ED8F03'],
    },
    {
      id: '5',
      name: 'Party Songs',
      icon: '🎊',
      query: 'party songs',
      color: ['#00F260', '#0575E6'],
    },
    {
      id: '6',
      name: 'Devotional',
      icon: '🙏',
      query: 'devotional songs',
      color: ['#834D9B', '#D04ED6'],
    },
  ];

  useEffect(() => {
    loadSearchHistory();
    
    if (route?.params?.query) {
      handleSearch(route.params.query);
    }
  }, []);

  useEffect(() => {
    // Real-time search as user types
    if (query.length > 0) {
      setShowSuggestions(true);
      
      // Debounce search
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }

      searchTimeout.current = setTimeout(() => {
        fetchSuggestions(query);
      }, 500); // Wait 500ms after user stops typing

      return () => {
        if (searchTimeout.current) {
          clearTimeout(searchTimeout.current);
        }
      };
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
      setResults([]);
    }
  }, [query]);

  const loadSearchHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('searchHistory');
      if (history) {
        setSearchHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const saveSearchHistory = async (searchQuery) => {
    try {
      let history = await AsyncStorage.getItem('searchHistory');
      history = history ? JSON.parse(history) : [];
      
      // Remove if already exists
      history = history.filter(item => item.toLowerCase() !== searchQuery.toLowerCase());
      
      // Add to beginning
      history.unshift(searchQuery);
      
      // Keep only last 10 searches
      history = history.slice(0, 10);
      
      await AsyncStorage.setItem('searchHistory', JSON.stringify(history));
      setSearchHistory(history);
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  };

  const clearSearchHistory = async () => {
    try {
      await AsyncStorage.removeItem('searchHistory');
      setSearchHistory([]);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

  const fetchSuggestions = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    try {
      const result = await searchSongs(searchQuery);
      const songList = Array.isArray(result) ? result : [result];
      setSuggestions(songList.slice(0, 5)); // Show top 5 suggestions
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return;

    Keyboard.dismiss();
    setShowSuggestions(false);
    setLoading(true);
    
    try {
      // Save to search history
      await saveSearchHistory(searchQuery);
      
      // Search for songs
      const result = await searchSongs(searchQuery);
      const songList = Array.isArray(result) ? result : [result];
      setResults(songList);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    }
    
    setLoading(false);
  };

  const handleSuggestionPress = (song) => {
    setQuery(song.song || song.title);
    setShowSuggestions(false);
    Keyboard.dismiss();
    
    // Save song name to history and navigate
    saveSearchHistory(song.song || song.title);
    navigation.navigate('Player', {song, playlist: suggestions});
  };

  const handleHistoryItemPress = (historyQuery) => {
    setQuery(historyQuery);
    handleSearch(historyQuery);
  };

  const removeHistoryItem = async (historyQuery) => {
    try {
      let history = await AsyncStorage.getItem('searchHistory');
      history = history ? JSON.parse(history) : [];
      history = history.filter(item => item !== historyQuery);
      
      await AsyncStorage.setItem('searchHistory', JSON.stringify(history));
      setSearchHistory(history);
    } catch (error) {
      console.error('Error removing history item:', error);
    }
  };

  const handleSongPress = async (song) => {
    // Save to recently played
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

    navigation.navigate('Player', {song, playlist: results});
  };

  const renderSuggestionItem = ({item}) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleSuggestionPress(item)}>
      <Image source={{uri: item.image}} style={styles.suggestionImage} />
      <View style={styles.suggestionInfo}>
        <Text style={styles.suggestionTitle} numberOfLines={1}>
          {item.song || item.title}
        </Text>
        <Text style={styles.suggestionArtist} numberOfLines={1}>
          {item.primary_artists || item.artist}
        </Text>
      </View>
      <Icon name="arrow-up-outline" size={20} color="#666" />
    </TouchableOpacity>
  );

  const renderSongItem = ({item}) => (
    <TouchableOpacity
      style={styles.songCard}
      onPress={() => handleSongPress(item)}>
      <Image source={{uri: item.image}} style={styles.songImage} />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.song || item.title}
        </Text>
        <Text style={styles.artistName} numberOfLines={1}>
          {item.primary_artists || item.artist}
        </Text>
        <View style={styles.songMeta}>
          <Text style={styles.metaText}>{item.language || 'Hindi'}</Text>
          {item.play_count && (
            <>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.metaText}>
                {(item.play_count / 1000000).toFixed(1)}M plays
              </Text>
            </>
          )}
        </View>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <Icon name="ellipsis-vertical" size={20} color="#888" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderPopularSearch = ({item}) => (
    <TouchableOpacity
      style={styles.popularCard}
      onPress={() => {
        setQuery(item.query);
        handleSearch(item.query);
      }}>
      <LinearGradient colors={item.color} style={styles.popularGradient}>
        <Text style={styles.popularIcon}>{item.icon}</Text>
        <Text style={styles.popularName}>{item.name}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Songs, artists, albums..."
            placeholderTextColor="#666"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery('');
                setResults([]);
                setSuggestions([]);
                setShowSuggestions(false);
              }}>
              <Icon name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        
        {/* Real-time Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <Text style={styles.sectionTitle}>Suggestions</Text>
            <FlatList
              data={suggestions}
              renderItem={renderSuggestionItem}
              keyExtractor={(item, index) => `suggestion-${index}`}
              scrollEnabled={false}
            />
          </View>
        )}

        {/* Loading */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1DB954" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        )}

        {/* Search Results */}
        {!showSuggestions && !loading && results.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.sectionTitle}>
              Found {results.length} result{results.length !== 1 ? 's' : ''}
            </Text>
            <FlatList
              data={results}
              renderItem={renderSongItem}
              keyExtractor={(item, index) => `result-${index}`}
              scrollEnabled={false}
            />
          </View>
        )}

        {/* No Results */}
        {!showSuggestions && !loading && query.length > 0 && results.length === 0 && (
          <View style={styles.noResultsContainer}>
            <Icon name="search-outline" size={64} color="#666" />
            <Text style={styles.noResultsText}>No results found</Text>
            <Text style={styles.noResultsSubtext}>
              Try searching with different keywords
            </Text>
          </View>
        )}

        {/* Default View - Search History and Popular */}
        {!showSuggestions && !loading && query.length === 0 && (
          <>
            {/* Search History */}
            {searchHistory.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Searches</Text>
                  <TouchableOpacity onPress={clearSearchHistory}>
                    <Text style={styles.clearText}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                {searchHistory.map((item, index) => (
                  <View key={index} style={styles.historyItem}>
                    <TouchableOpacity
                      style={styles.historyButton}
                      onPress={() => handleHistoryItemPress(item)}>
                      <Icon name="time-outline" size={20} color="#666" />
                      <Text style={styles.historyText}>{item}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeHistoryItem(item)}>
                      <Icon name="close" size={18} color="#666" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Popular Searches */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Browse Categories</Text>
              <FlatList
                data={popularSearches}
                renderItem={renderPopularSearch}
                keyExtractor={(item) => item.id}
                numColumns={2}
                scrollEnabled={false}
                columnWrapperStyle={styles.popularRow}
              />
            </View>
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
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 12,
  },
  content: {
    flex: 1,
  },
  
  // Suggestions
  suggestionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  suggestionImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: '#1a1a2e',
  },
  suggestionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  suggestionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  suggestionArtist: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  
  // Loading
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: '#b3b3b3',
    fontSize: 16,
    marginTop: 12,
  },
  
  // Results
  resultsContainer: {
    paddingHorizontal: 20,
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  songImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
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
  songMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  metaText: {
    color: '#666',
    fontSize: 12,
  },
  metaDot: {
    color: '#666',
    marginHorizontal: 6,
  },
  moreButton: {
    padding: 8,
  },
  
  // No Results
  noResultsContainer: {
    padding: 60,
    alignItems: 'center',
  },
  noResultsText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  noResultsSubtext: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 8,
  },
  
  // Section
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  clearText: {
    color: '#1DB954',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // History
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  historyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyText: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 12,
  },
  removeButton: {
    padding: 8,
  },
  
  // Popular
  popularRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  popularCard: {
    width: '48%',
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
  },
  popularGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  popularIcon: {
    fontSize: 28,
  },
  popularName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default SearchScreen;
