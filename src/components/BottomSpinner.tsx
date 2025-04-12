import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';

const BottomSpinner = ({showSpinner}: {showSpinner?: boolean}) => {
  return (
    <>
      {showSpinner && (
        <View style={styles.view}>
          <ActivityIndicator size="large" color="white" />
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  view: {
    position: 'absolute',
    bottom: 100,
    zIndex: 999,
    alignItems: 'center',
    width: '100%',
  },
});

export default BottomSpinner;
