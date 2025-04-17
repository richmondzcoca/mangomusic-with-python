/* eslint-disable react-native/no-inline-styles */
import React, {useCallback, useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import HomeScreen from './screens/HomeScreen';
import DownloadedScreen from './screens/DownloadedScreen';
import GlobalProvider from './context/GlobalContext';
import Layout from './components/Layout';
import BootSplash from 'react-native-bootsplash';
import {Image, Text, View} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SearchDataItemsInterface} from './interface';
import DownloadQueueScreen from './screens/DownloadQueueScreen';
import GlobalLayout from './components/GlobalLayout';
// import PlayListScreen from './screens/PlaylistScreen';
// import Title from './components/Title';

export type RootStackParamList = {
  HomeRoot: undefined;
  Downloaded: undefined;
  DownloadQueue: undefined;
  Playlist: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Play: {
    item: SearchDataItemsInterface;
  };
};

const Tab = createBottomTabNavigator<RootStackParamList>();
const RootStack = createNativeStackNavigator<HomeStackParamList>();

const HomeRoot = () => {
  return (
    <RootStack.Navigator>
      <RootStack.Screen
        name="Home"
        component={HomeScreen}
        options={{headerShown: false}}
      />
    </RootStack.Navigator>
  );
};

const App = () => {
  useEffect(() => {
    BootSplash.hide({fade: true});
  }, []);

  const Logo = useCallback(
    () => (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
          flex: 1,
          width: '100%',
        }}>
        <Image
          source={require('./assets/logo/icon.png')}
          style={{width: 30, height: 30}}
        />
        <Text style={{fontSize: 12, color: 'gray'}}>mango music</Text>
      </View>
    ),
    [],
  );

  const HomeIcon = useCallback(
    () => <MaterialIcon name="home" color="white" size={20} />,
    [],
  );
  const DownloadIcon = useCallback(
    () => <MaterialIcon name="download" color="white" size={20} />,
    [],
  );
  const DownloadQueueIcon = useCallback(
    () => <MaterialIcon name="queue" color="white" size={20} />,
    [],
  );
  // const PlaylistIcon = useCallback(
  //   () => <MaterialIcon name="queue-music" color="white" size={20} />,
  //   [],
  // );
  const screenOptions: BottomTabNavigationOptions = {
    headerShown: false,
    tabBarShowLabel: false,
    tabBarActiveBackgroundColor: '#344955',
    tabBarInactiveBackgroundColor: '#202121',
  };
  const homeOptions: BottomTabNavigationOptions = {
    tabBarIcon: HomeIcon,
    tabBarIconStyle: {
      flex: 1,
    },
    headerShown: true,
    headerStyle: {
      backgroundColor: '#000',
      height: 30,
    },
    headerTitleStyle: {
      color: 'white',
    },
    headerRight: Logo,
    headerTitle: '',
  };
  const downloadOptions: BottomTabNavigationOptions = {
    tabBarIcon: DownloadIcon,
    tabBarIconStyle: {
      flex: 1,
    },
    headerShown: true,
    headerStyle: {
      backgroundColor: '#202121',
    },
    headerTitleStyle: {
      color: 'white',
    },
  };
  const downloadQueueOptions: BottomTabNavigationOptions = {
    tabBarIcon: DownloadQueueIcon,
    tabBarIconStyle: {
      flex: 1,
    },
    headerShown: true,
    headerStyle: {
      backgroundColor: '#202121',
    },
    headerTitleStyle: {
      color: 'white',
    },
    headerTitle: 'Download Queue',
  };
  // const playListOptions: BottomTabNavigationOptions = {
  //   tabBarIcon: PlaylistIcon,
  //   tabBarIconStyle: {
  //     flex: 1,
  //   },
  //   headerShown: true,
  //   headerStyle: {
  //     backgroundColor: '#202121',
  //   },
  //   headerTitleStyle: {
  //     color: 'white',
  //   },
  //   headerTitle: 'Playlist',
  //   headerRight: useCallback(
  //     () => <Title />,
  //     [],
  //   )
  //   ,
  // };
  return (
    <GlobalProvider>
      <Layout>
        <NavigationContainer>
          <Tab.Navigator screenOptions={screenOptions}>
            <Tab.Screen
              name="HomeRoot"
              component={HomeRoot}
              options={homeOptions}
            />
            <Tab.Screen
              name="Downloaded"
              component={DownloadedScreen}
              options={downloadOptions}
            />
            <Tab.Screen
              name="DownloadQueue"
              component={DownloadQueueScreen}
              options={downloadQueueOptions}
            />
            {/* <Tab.Screen
              name="Playlist"
              component={PlayListScreen}
              options={playListOptions}
            /> */}
          </Tab.Navigator>
        </NavigationContainer>
      </Layout>
      <GlobalLayout />
    </GlobalProvider>
  );
};

export default App;
