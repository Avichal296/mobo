import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ScannerScreen } from './src/screens/ScannerScreen';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <ScannerScreen />
    </SafeAreaProvider>
  );
}

export default App;
