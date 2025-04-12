import CheckBox from '@react-native-community/checkbox';
import React, {PropsWithChildren, useEffect} from 'react';
import {
  Modal,
  ModalProps,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import Icon from 'react-native-vector-icons/FontAwesome5';
import {useGlobalContext} from '../context/GlobalContext';

interface IProps {
  setShowModal?: React.Dispatch<React.SetStateAction<boolean>>;
  name?: string;
}

export const CustomModal: React.FC<
  ModalProps & IProps & PropsWithChildren
> = props => {
  // State
  const {setShowModal, children, name} = props;
  const {
    runShuffleGenerator,
    shuffleIsOn,
    setShuffleIsOn,
    playlistIsOn,
    setPlaylistIsOn,
  } = useGlobalContext();

  useEffect(() => {
    changeNavigationBarColor('black');
  }, []);

  const handleOnPress = () => setShowModal?.(false);
  const handlePressShuffleOn = () => {
    setShuffleIsOn(prev => {
      if (!prev) {
        runShuffleGenerator();
      }
      return !prev;
    });
  };
  const handlePressPlaylistOn = () => {
    setPlaylistIsOn(prev => {
      return !prev;
    });
  };

  return (
    <Modal {...props}>
      {name ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={styles.scrollView}>
          <View style={styles.view1}>
            <View style={styles.view3}>
              <TouchableOpacity onPress={handleOnPress}>
                <Icon
                  name="arrow-left"
                  color="white"
                  size={20}
                  style={styles.icon}
                />
              </TouchableOpacity>
              <Text style={styles.text}>{name}</Text>
            </View>
            {props.name === 'Playlist' && (
              <View style={styles.view4}>
                <TouchableOpacity
                  onPress={handlePressShuffleOn}
                  style={styles.touchable1}>
                  <CheckBox
                    onValueChange={handlePressShuffleOn}
                    value={shuffleIsOn}
                  />
                  <Text style={styles.gray}>Shuffle On</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handlePressPlaylistOn}
                  style={styles.touchable1}>
                  <CheckBox
                    onValueChange={handlePressPlaylistOn}
                    value={playlistIsOn}
                  />
                  <Text style={styles.gray}>Playlist On</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          {children}
        </ScrollView>
      ) : (
        <View style={styles.view2}>{children}</View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: 'black',
    flex: 1,
    padding: 20,
  },
  view1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  view2: {
    flex: 1,
    backgroundColor: 'black',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  view3: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  view4: {
    flexDirection: 'row',
    columnGap: 5,
  },
  icon: {
    marginHorizontal: 5,
    marginRight: 20,
  },
  text: {color: 'white', fontSize: 20},
  touchable1: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gray: {
    color: 'gray',
  },
});
