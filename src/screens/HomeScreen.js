import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {searchSongs} from '../services/api';

const {width} = Dimensions.get('window');
const CAROUSEL_WIDTH = width - 40;

const HomeScreen = ({navigation}) => {
  const [greeting, setGreeting] = useState('');
  const [displayText, setDisplayText] = useState('');
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [trending, setTrending] = useState([]);
  const [featuredSongs, setFeaturedSongs] = useState([]);
  const [categorySongs, setCategorySongs] = useState({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoScrollIndex, setAutoScrollIndex] = useState(0);
  
  const textIndex = useRef(0);
  const currentTextIndex = useRef(0);
  const carouselRef = useRef(null);
  const autoScrollTimer = useRef(null);
  
  const texts = ['Vibe-Ex', 'By Exceptionz'];

  const categories = [
    { id: '1', name: 'Bollywood Party', query: 'bollywood hits' },
    { id: '2', name: 'Punjabi Hits', query: 'punjabi songs' },
    { id: '3', name: 'Romantic Songs', query: 'romantic hindi' },
    { id: '4', name: 'Devotional', query: 'devotional songs' },
    { id: '5', name: 'Tamil Hits', query: 'tamil songs' },
    { id: '6', name: 'Telugu Melody', query: 'telugu songs' },
    { id: '7', name: 'Sad Songs', query: 'sad songs hindi' },
    { id: '8', name: 'Workout Mix', query: 'workout songs' },
    { id: '9', name: 'Love Songs', query: 'love songs' },
    { id: '10', name: 'Party Anthems', query: 'party songs' },
    { id: '11', name: '90s Classics', query: '90s hindi songs' },
    { id: '12', name: 'Chill Vibes', query: 'chill songs' },
  ];

  useEffect(() => {
    updateGreeting();
    loadRecentlyPlayed();
    loadMusic();
    loadCategoryImages();
    
    // Typewriter animation
    const typewriterInterval = setInterval(() => {
      const currentText = texts[currentTextIndex.current];
      
      if (textIndex.current < currentText.length) {
        setDisplayText(currentText.substring(0, textIndex.current + 1));
        textIndex.current++;
      } else {
        setTimeout(() => {
          textIndex.current = 0;
          currentTextIndex.current = (currentTextIndex.current + 1) % texts.length;
        }, 2000);
      }
    }, 150);

    return () => {
      clearInterval(typewriterInterval);
      if (autoScrollTimer.current) {
        clearInterval(autoScrollTimer.current);
      }
    };
  }, []);

  // Auto-scroll for carousel
  useEffect(() => {
    if (featuredSongs.length > 1) {
      autoScrollTimer.current = setInterval(() => {
        setAutoScrollIndex(prevIndex => {
          const nextIndex = (prevIndex + 1) % featuredSongs.length;
          
          if (carouselRef.current) {
            carouselRef.current.scrollToOffset({
              offset: nextIndex * (CAROUSEL_WIDTH + 20),
              animated: true,
            });
          }
          
          return nextIndex;
        });
      }, 4000);

      return () => {
        if (autoScrollTimer.current) {
          clearInterval(autoScrollTimer.current);
        }
      };
    }
  }, [featuredSongs.length]);

  const updateGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting('Good Morning');
    } else if (hour < 17) {
      setGreeting('Good Afternoon');
    } else if (hour < 21) {
      setGreeting('Good Evening');
    } else {
      setGreeting('Good Night');
    }
  };

  const loadRecentlyPlayed = async () => {
    try {
      const recent = await AsyncStorage.getItem('recentlyPlayed');
      if (recent) {
        const parsedRecent = JSON.parse(recent);
        setRecentlyPlayed(parsedRecent);
        console.log('Recently played loaded:', parsedRecent.length);
      }
    } catch (error) {
      console.error('Error loading recently played:', error);
    }
  };

  const loadCategoryImages = async () => {
    try {
      const categoryData = {};
      
      // Load one song per category to get images for all 12 categories
      for (const category of categories) {
        try {
          const result = await searchSongs(category.query);
          const song = Array.isArray(result) ? result[0] : result;
          if (song && song.image) {
            categoryData[category.id] = song;
          }
        } catch (err) {
          console.error(`Error loading category ${category.name}:`, err);
        }
      }
      
      setCategorySongs(categoryData);
      console.log('Category images loaded:', Object.keys(categoryData).length);
    } catch (error) {
      console.error('Error loading category images:', error);
    }
  };

  const loadMusic = async () => {
    setLoading(true);
    try {
      const [trendingResult, featuredResult] = await Promise.all([
        searchSongs('trending 2025'),
        searchSongs('top hits bollywood'),
      ]);
      
      const trendingList = Array.isArray(trendingResult) ? trendingResult : [trendingResult];
      const featuredList = Array.isArray(featuredResult) ? featuredResult : [featuredResult];
      
      setTrending(trendingList.slice(0, 20));
      setFeaturedSongs(featuredList.slice(0, 5));
    } catch (error) {
      console.error('Error loading music:', error);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadRecentlyPlayed(),
      loadMusic(),
      loadCategoryImages(),
    ]);
    setRefreshing(false);
  };

  const handleSongPress = async (song) => {
    try {
      let recent = await AsyncStorage.getItem('recentlyPlayed');
      recent = recent ? JSON.parse(recent) : [];
      recent = recent.filter(item => item.id !== song.id);
      recent.unshift(song);
      recent = recent.slice(0, 20);
      
      await AsyncStorage.setItem('recentlyPlayed', JSON.stringify(recent));
      await AsyncStorage.setItem('currentSong', JSON.stringify(song));
      
      setRecentlyPlayed(recent);
      navigation.navigate('Player', {song, playlist: trending});
    } catch (error) {
      console.error('Error saving recently played:', error);
    }
  };

  const handleCategoryPress = async (query) => {
    try {
      const result = await searchSongs(query);
      const songs = Array.isArray(result) ? result : [result];
      if (songs.length > 0) {
        navigation.navigate('Player', {song: songs[0], playlist: songs});
      }
    } catch (error) {
      console.error('Error loading category:', error);
    }
  };

  // Featured Carousel Item
  const renderFeaturedItem = ({item}) => (
    <TouchableOpacity
      style={styles.featuredCard}
      onPress={() => handleSongPress(item)}
      activeOpacity={0.9}>
      <Image 
        source={{uri: item.image}} 
        style={styles.featuredImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.featuredGradient}>
        <View style={styles.featuredContent}>
          <Text style={styles.featuredTitle} numberOfLines={2}>
            {item.song || item.title}
          </Text>
          <Text style={styles.featuredArtist} numberOfLines={1}>
            {item.primary_artists || item.artist}
          </Text>
          <TouchableOpacity style={styles.featuredPlayButton}>
            <Icon name="play" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  // Quick Pick with API Images
  const renderQuickPick = ({item}) => {
    const song = categorySongs[item.id];
    
    return (
      <TouchableOpacity
        style={styles.quickPickCard}
        onPress={() => handleCategoryPress(item.query)}
        activeOpacity={0.9}>
        {song && song.image ? (
          <Image 
            source={{uri: song.image}} 
            style={styles.quickPickImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.quickPickImage, styles.placeholderImage]}>
            <Icon name="musical-notes" size={40} color="#666" />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.quickPickGradient}>
          <Text style={styles.quickPickName} numberOfLines={2}>
            {item.name}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // Recently Played
  const renderRecentSong = ({item}) => (
    <TouchableOpacity
      style={styles.recentCard}
      onPress={() => handleSongPress(item)}>
      <Image 
        source={{uri: item.image}} 
        style={styles.recentImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.recentGradient}>
        <Icon name="play-circle" size={32} color="rgba(255,255,255,0.95)" />
      </LinearGradient>
      <Text style={styles.recentTitle} numberOfLines={1}>
        {item.song || item.title}
      </Text>
      <Text style={styles.recentArtist} numberOfLines={1}>
        {item.primary_artists || item.artist}
      </Text>
    </TouchableOpacity>
  );

  // Trending with large album art
  const renderTrendingItem = ({item, index}) => (
    <TouchableOpacity
      style={styles.trendingCard}
      onPress={() => handleSongPress(item)}>
      <Image 
        source={{uri: item.image}} 
        style={styles.trendingImage}
        resizeMode="cover"
      />
      <View style={styles.trendingInfo}>
        <View style={styles.trendingRank}>
          <Text style={styles.rankText}>#{index + 1}</Text>
        </View>
        <View style={styles.trendingDetails}>
          <Text style={styles.trendingTitle} numberOfLines={1}>
            {item.song || item.title}
          </Text>
          <Text style={styles.trendingArtist} numberOfLines={1}>
            {item.primary_artists || item.artist}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.trendingPlayButton}
          onPress={(e) => {
            e.stopPropagation();
            handleSongPress(item);
          }}>
          <Icon name="play" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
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
        
        {/* Header with Typewriter */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.typewriterText}>
              {displayText}
              <Text style={styles.cursor}>|</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.settingsButton}>
            <Icon name="notifications-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Auto-Scrolling Featured Carousel */}
        {featuredSongs.length > 0 && (
          <View style={styles.featuredSection}>
            <FlatList
              ref={carouselRef}
              data={featuredSongs}
              renderItem={renderFeaturedItem}
              keyExtractor={(item, index) => `featured-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={CAROUSEL_WIDTH + 20}
              snapToAlignment="start"
              decelerationRate="fast"
              contentContainerStyle={styles.carouselContainer}
              onScrollBeginDrag={() => {
                if (autoScrollTimer.current) {
                  clearInterval(autoScrollTimer.current);
                }
              }}
            />
            {/* Pagination Dots */}
            <View style={styles.pagination}>
              {featuredSongs.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === autoScrollIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          </View>
        )}

        {/* Recently Played Section */}
        {recentlyPlayed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Played</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={recentlyPlayed.slice(0, 10)}
              renderItem={renderRecentSong}
              keyExtractor={(item, index) => `recent-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Quick Picks - First 6 Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Picks</Text>
          <FlatList
            data={categories.slice(0, 6)}
            renderItem={renderQuickPick}
            keyExtractor={(item) => item.id}
            numColumns={3}
            scrollEnabled={false}
            columnWrapperStyle={styles.quickPickRow}
          />
        </View>

        {/* Browse More - Last 6 Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse More</Text>
          <FlatList
            data={categories.slice(6, 12)}
            renderItem={renderQuickPick}
            keyExtractor={(item) => item.id}
            numColumns={3}
            scrollEnabled={false}
            columnWrapperStyle={styles.quickPickRow}
          />
        </View>

        {/* Trending Now */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Trending Now 🔥</Text>
              <Text style={styles.sectionSubtitle}>Most played this week</Text>
            </View>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : (
            <FlatList
              data={trending}
              renderItem={renderTrendingItem}
              keyExtractor={(item, index) => `trending-${index}`}
              scrollEnabled={false}
            />
          )}
        </View>

        <View style={{height: 100}} />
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
    alignItems: 'flex-start',
    padding: 20,
    paddingTop: 50,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  typewriterText: {
    fontSize: 20,
    color: '#1DB954',
    marginTop: 8,
    fontWeight: '600',
  },
  cursor: {
    color: '#1DB954',
    fontWeight: 'bold',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Featured Carousel
  featuredSection: {
    marginVertical: 20,
  },
  carouselContainer: {
    paddingLeft: 20,
  },
  featuredCard: {
    width: CAROUSEL_WIDTH,
    height: 300,
    marginRight: 20,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  featuredContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  featuredTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  featuredArtist: {
    fontSize: 16,
    color: '#b3b3b3',
    marginBottom: 16,
  },
  featuredPlayButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#1DB954',
    width: 24,
  },
  
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#b3b3b3',
    marginTop: 4,
  },
  seeAll: {
    color: '#1DB954',
    fontSize: 14,
    fontWeight: '600',
  },
  horizontalList: {
    paddingRight: 20,
  },
  
  // Quick Picks
  quickPickRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickPickCard: {
    width: (width - 60) / 3,
    height: (width - 60) / 3,
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  quickPickImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a2e',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  quickPickGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    padding: 8,
  },
  quickPickName: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3,
  },
  
  // Recently Played
  recentCard: {
    width: 140,
    marginRight: 12,
  },
  recentImage: {
    width: 140,
    height: 140,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
  },
  recentGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  recentArtist: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 4,
  },
  
  // Trending
  trendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  trendingImage: {
    width: 80,
    height: 80,
    backgroundColor: '#1a1a2e',
  },
  trendingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  trendingRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(29, 185, 84, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: '#1DB954',
    fontSize: 14,
    fontWeight: 'bold',
  },
  trendingDetails: {
    flex: 1,
  },
  trendingTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  trendingArtist: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 4,
  },
  trendingPlayButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1DB954',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    color: '#b3b3b3',
    fontSize: 16,
  },
});

export default HomeScreen;
