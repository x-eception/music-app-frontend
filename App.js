import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import {setupPlayer} from './src/services/musicController';

const App = () => {
  useEffect(() => {
    setupPlayer();
  }, []);

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1a1a2e"
        translucent={true}
      />
      <AppNavigator />
    </>
  );
};

export default App;
