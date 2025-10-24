import React from 'react';
import {View, StyleSheet, TouchableOpacity, Text} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';

import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import PlayerScreen from '../screens/PlayerScreen';
import PlaylistScreen from '../screens/PlaylistScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SimpleMiniPlayer from '../components/SimpleMiniPlayer';
import PlaylistDetailScreen from '../screens/PlaylistDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Custom Tab Bar
function CustomTabBar({state, descriptors, navigation}) {
  return (
    <LinearGradient
      colors={['rgba(26,26,46,0.98)', 'rgba(15,52,96,0.98)']}
      style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        let iconName = '';
        let label = '';

        switch (route.name) {
          case 'Home':
            iconName = isFocused ? 'home' : 'home-outline';
            label = 'Home';
            break;
          case 'Search':
            iconName = isFocused ? 'search' : 'search-outline';
            label = 'Search';
            break;
          case 'Library':
            iconName = isFocused ? 'library' : 'library-outline';
            label = 'Library';
            break;
          case 'Favorites':
            iconName = isFocused ? 'heart' : 'heart-outline';
            label = 'Favorites';
            break;
        }

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabButton}>
            <View
              style={[
                styles.iconContainer,
                isFocused && styles.activeIconContainer,
              ]}>
              <Icon
                name={iconName}
                size={24}
                color={isFocused ? '#1DB954' : 'rgba(255,255,255,0.6)'}
              />
            </View>
            <Text
              style={[
                styles.tabLabel,
                isFocused && styles.activeTabLabel,
              ]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </LinearGradient>
  );
}

const TabNavigator = () => {
  return (
    <View style={{flex: 1}}>
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}>
        <Tab.Screen name="Home" component={HomeScreen} options={{headerShown: false}}/>
        <Tab.Screen name="Search" component={SearchScreen} options={{headerShown: false}}/>
        <Tab.Screen name="Library" component={PlaylistScreen} options={{headerShown: false}}/>
        <Tab.Screen name="Favorites" component={FavoritesScreen} options={{headerShown: false}}/>
      </Tab.Navigator>
      
      {/* MiniPlayer - will show when song is playing */}
      <SimpleMiniPlayer />
    </View>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          animation: 'slide_from_bottom',
        }}>
        <Stack.Screen
          name="Main"
          component={TabNavigator}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            presentation: 'modal',
            headerShown: false,
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="PlaylistDetail"
          component={PlaylistDetailScreen}
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
    paddingHorizontal: 10,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.1)',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  activeIconContainer: {
    backgroundColor: 'rgba(29, 185, 84, 0.15)',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  activeTabLabel: {
    color: '#1DB954',
  },
});

export default AppNavigator;
