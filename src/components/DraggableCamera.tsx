import React, { useRef, useState } from "react";
import { View, PanResponder, StyleSheet } from "react-native";
import { Camera } from "react-native-vision-camera";

// Added props to receive from parent
const DraggableCamera = ({ cameraRef, device, isActive }: any) => {
  const [position, setPosition] = useState({ x: 200, y: 300 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        setPosition({
          x: gesture.moveX - 60,
          y: gesture.moveY - 80,
        });
      },
    })
  ).current;

  // If no device is passed yet, don't render a black box
  if (!device) return null;

  return (
    <View
      style={[styles.cameraBox, { top: position.y, left: position.x }]}
      {...panResponder.panHandlers}
    >
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill} // Use absoluteFill to ensure it covers the box
        device={device}
        isActive={isActive} // Controlled by parent (e.g., pauses when app is backgrounded)
        photo={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  cameraBox: {
    position: "absolute",
    width: 120,
    height: 160,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "black", // If it stays black now, the device isn't ready
    elevation: 5, // Adds a shadow on Android
    zIndex: 999,  // Ensures it stays on top of questions
  },
});

export default DraggableCamera;