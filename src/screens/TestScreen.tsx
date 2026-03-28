import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
  SafeAreaView,
  AppState,
} from 'react-native';
import { Camera } from 'react-native-camera-kit';
import { captureRef } from 'react-native-view-shot';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeModules } from 'react-native';
import { questions } from "../data/questions";
import { startRecording, stopRecording } from '../utils/audioRecorder';
import { requestAudioPermission } from '../utils/permissions';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Test'>;

const MAX_WARNINGS = 3;

export default function TestScreen() {
  const navigation = useNavigation<any>();

  const [hasPermission, setHasPermission] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [warnings, setWarnings] = useState(0);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const { SecureScreen } = NativeModules;

  const proctorLogsRef = useRef<
    { ui: string; face: string; type: string; timestamp: string; reason?: string }[]
  >([]);
  const lastStrikeTime = useRef<number>(0);
  const containerRef = useRef<View>(null);
  const cameraRef = useRef<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const currentQuestion = questions[currentIndex];
  const [isSubmitted, setIsSubmitted] = useState(false);
  const isRecordingRef = useRef<boolean>(false);

  // audio recording permission and start
  useEffect(() => {
    const start = async () => {
      const granted = await requestAudioPermission();

      if (granted) {
        const path = await startRecording();
        if (path) {
          isRecordingRef.current = true;
          console.log('Recording started successfully');
        }
      } else {
        console.log('Audio Permission denied');
      }
    };

    start();

    // Cleanup when user forces back button or exits unexpectedly
    return () => {
      if (isRecordingRef.current) {
        console.log('Screen unmounted, forcefully stopping audio...');
        stopRecording();
        isRecordingRef.current = false;
      }
    };
  }, []);

  //screenshot restrictions
  useEffect(() => {
    SecureScreen?.enable(); // block screenshot

    return () => {
      SecureScreen?.disable(); // allow when leaving screen
    };
  }, []);
  console.log("SecureScreen:", SecureScreen);

  // --- Check camera permission ---
  useEffect(() => {
    const checkPermission = async () => {
      if (Platform.OS !== 'android') return;
      const granted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );
      setHasPermission(granted);
    };
    checkPermission();
  }, []);

  // --- Camera active only when this screen is focused ---
  useFocusEffect(
    useCallback(() => {
      // Gave the microphone 500ms to initialize before turning on the camera
      const timer = setTimeout(() => {
        setCameraActive(true);
      }, 500);

      return () => {
        clearTimeout(timer);
        setCameraActive(false);
      }
    }, [])
  );
  // --- Navigate to Preview with logs ---
  const submitTest = useCallback(async () => {
    if (isSubmitted) return;

    setIsSubmitted(true);
    setCameraActive(false);

    let audioFile = null;

    // Safely stop recording only once
    if (isRecordingRef.current) {
      isRecordingRef.current = false; // Mark it as stopped immediately
      audioFile = await stopRecording();
      console.log("Audio file saved at:", audioFile);
    }

    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'Preview',
          params: {
            logs: proctorLogsRef.current,
            totalWarnings: warnings,
            audio: audioFile,
          },
        },
      ],
    });
  }, [navigation, warnings, isSubmitted]);

  // --- Silent screen + camera capture ---
  const captureSnapshot = async (reason?: string) => {
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 100));

      if (containerRef.current) {
        // UI Screenshot
        const uiUri = await captureRef(containerRef, {
          format: "jpg",
          quality: 1,
        });

        //  Camera Capture (REAL FIX)
        let faceUri = null;

        try {
          if (cameraRef.current) {
            const photo = await cameraRef.current.capture({
              quality: 0.8,
              base64: false,
              shutterSound: false,
            });

            faceUri = photo?.uri || photo?.path;

            console.log("Camera captured:", faceUri);
          }
        } catch (e) {
          console.log("Camera capture failed", e);
        }

        const timestamp = new Date().toLocaleTimeString();

        // Save BOTH separately
        proctorLogsRef.current.push({
          ui: uiUri,
          face: faceUri,
          type: reason ? "STRIKE" : "SURVEILLANCE",
          timestamp,
          reason,
        });
      }
    } catch (e) {
      console.log("Capture failed", e);
    }
  };

  // const captureSnapshot = async (reason?: string) => {   // partially working (UI capture only, camera fails silently)
  //   try {
  //     // ONLY disable secure (NOT camera)
  //     SecureScreen?.disable();

  //     // wait for UI stabilization
  //     await new Promise<void>((r) => setTimeout(r, 250));

  //     let uiUri = "";

  //     if (containerRef.current) {
  //       uiUri = await captureRef(containerRef, {
  //         format: "png",
  //         quality: 1,
  //       });
  //     }

  //     //capture camera silently (NO UI impact)
  //     const faceUri = (await captureFace()) || "";

  //     const timestamp = new Date().toLocaleTimeString();

  //     proctorLogsRef.current.push({
  //       ui: uiUri,
  //       face: faceUri,
  //       type: reason ? "STRIKE" : "SURVEILLANCE",
  //       timestamp,
  //       reason,
  //     });

  //     // restore secure
  //     SecureScreen?.enable();

  //   } catch (e) {
  //     console.log("Capture failed", e);
  //   }
  // };

  // --- Cheating detector (cooldown 2s) ---
  const handleCheatingAttempt = useCallback(() => {
    const now = Date.now();
    if (now - lastStrikeTime.current < 2000) return;
    lastStrikeTime.current = now;
    captureSnapshot('Tab switch / app backgrounded');
    setWarnings((prev) => prev + 1);
  }, []);

  // --- Warning messages side-effect ---
  useEffect(() => {
    if (warnings === 1) {
      setWarningMessage(
        '⚠️ WARNING!\n\nDo not leave the test screen.\n\nYou have 2 warnings left.'
      );
    } else if (warnings === 2) {
      setWarningMessage(
        '⚠️ FINAL WARNING!\n\nYour test will be terminated on the next violation.'
      );
    } else if (warnings >= MAX_WARNINGS) {
      submitTest();
    }
  }, [warnings, submitTest]);

  // --- AppState listener (home button / task switcher) ---
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') handleCheatingAttempt();
    });
    return () => sub.remove();
  }, [handleCheatingAttempt]);

  // --- Countdown timer (pauses when an overlay is shown) ---
  const endTimeRef = useRef<number>(Date.now() + 60 * 1000);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((endTimeRef.current - Date.now()) / 1000)
      );
      setTimeLeft(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        submitTest();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // --- Auto-submit on timer end; periodic capture every 15s ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (!warningMessage) {
        captureSnapshot();
      }
    }, 10000); // every 10 sec

    return () => clearInterval(interval);
  }, [warningMessage]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60)
      .toString()
      .padStart(2, '0')}`;
  const exitTest = () => setWarningMessage('exit_confirm');

  return (
    // @ts-ignore
    <GestureHandlerRootView style={styles.outerContainer}>
      <SafeAreaView style={styles.outerContainer}>
        {/* Capturable area */}
        <View ref={containerRef} style={styles.container} collapsable={false}>
          {/* Header row */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Test In Progress</Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
              {warnings > 0 && (
                <Text style={styles.warningText}>
                  Warnings: {warnings}/{MAX_WARNINGS}
                </Text>
              )}
            </View>
          </View>

          {/* Exam questions */}
          <View style={styles.testArea}>
            <Text style={styles.question}>
              {currentIndex + 1}. {currentQuestion.question}
            </Text>

            {currentQuestion.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                onPress={() =>
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: i,
                  }))
                }
              >
                <Text
                  style={[
                    styles.option,
                    answers[currentQuestion.id] === i && {
                      color: "#1976D2",
                      fontWeight: "bold",
                    },
                  ]}
                >
                  {String.fromCharCode(65 + i)}. {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.navigationButtons}>

            <TouchableOpacity
              disabled={currentIndex === 0}
              onPress={() => setCurrentIndex((prev) => prev - 1)}
              style={[
                styles.navButton,
                currentIndex === 0 && { backgroundColor: "#ccc" },
              ]}
            >
              <Text style={styles.navText}>Previous</Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={currentIndex === questions.length - 1}
              onPress={() => setCurrentIndex((prev) => prev + 1)}
              style={[
                styles.navButton,
                currentIndex === questions.length - 1 && { backgroundColor: "#ccc" },
              ]}
            >
              <Text style={styles.navText}>Next</Text>
            </TouchableOpacity>

          </View>
          {/*Submit button*/}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={submitTest}
          >
            <Text style={styles.submitText}>Submit Test</Text>
          </TouchableOpacity>

          {/* Exit button */}
          <TouchableOpacity style={styles.exitButton} onPress={exitTest}>
            <Text style={styles.exitText}>Exit Test</Text>
          </TouchableOpacity>
        </View>

        {/* Draggable floating camera overlay */}
        {hasPermission && cameraActive && !warningMessage && (
          <DraggableCamera cameraRef={cameraRef} />
        )}

        {/* Warning / exit-confirm overlay */}
        {warningMessage && (
          <View style={styles.warningOverlay}>
            <View style={styles.warningBox}>
              <Text style={styles.warningIcon}>⚠️</Text>

              <Text style={styles.warningBoxTitle}>SECURITY ALERT</Text>

              <Text style={styles.warningBoxSubTitle}>
                {warnings === 2 ? "FINAL WARNING!" : "WARNING"}
              </Text>

              <Text style={styles.warningBoxMessage}>
                {warningMessage === 'exit_confirm'
                  ? 'Are you sure you want to exit?\nYour progress will not be saved.'
                  : warningMessage}
              </Text>

              {warningMessage === 'exit_confirm' ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 20,
                  }}
                >
                  <TouchableOpacity
                    style={[
                      styles.warningButton,
                      { backgroundColor: '#666', marginRight: 10 },
                    ]}
                    onPress={() => setWarningMessage(null)}
                  >
                    <Text style={styles.warningButtonText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.warningButton, { backgroundColor: '#D32F2F' }]}
                    onPress={() => {
                      setCameraActive(false);
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'Home' }],
                      });
                    }}
                  >
                    <Text style={styles.warningButtonText}>Exit</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.warningButton}
                  onPress={() => setWarningMessage(null)}
                >
                  <Text style={styles.warningButtonText}>I Understand</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </SafeAreaView>
    </GestureHandlerRootView >
  );
}

// ─────────────────────────────────────────────
// Draggable front-camera overlay (Gesture Handler v2)
// ─────────────────────────────────────────────
const DraggableCamera = ({ cameraRef }: { cameraRef: React.RefObject<any> }) => {
  const translateX = useSharedValue(200);
  const translateY = useSharedValue(120);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.cameraContainer, animatedStyle]}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          cameraType={"front" as any}
          scanBarcode={false}
        />
      </Animated.View>
    </GestureDetector>
  );
};

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  // FULL WHITE BACKGROUND (FIXES DIM UI)
  outerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF', // changed
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: '#FFFFFF', // 🔥 IMPORTANT
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 25,
  },

  // DARKER TEXT (NO FADE)
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000', // changed
  },

  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D32F2F',
  },

  warningText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FF9800',
    marginTop: 4,
  },

  testArea: {
    flex: 1,
    backgroundColor: '#FFFFFF', // ensure clean capture
  },

  // PURE BLACK TEXT
  question: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000000', // changed
    marginTop: 20,
  },

  option: {
    fontSize: 16,
    marginVertical: 5,
    color: '#000000', // changed
    paddingLeft: 10,
  },

  exitButton: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    backgroundColor: '#DC3545',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  exitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  cameraContainer: {
    position: 'absolute',
    width: 160,
    height: 210,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    elevation: 10,
  },

  camera: {
    width: '100%',
    height: '100%',
  },

  // WARNING OVERLAY (UNCHANGED - already good)
  warningOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },

  warningBox: {
    width: '85%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 25,
    elevation: 10,
    alignItems: 'center',
  },

  warningIcon: {
    fontSize: 40,
    marginBottom: 10,
  },

  warningBoxTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 5,
    textAlign: 'center',
  },

  warningBoxSubTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
    marginBottom: 10,
    textAlign: 'center',
  },

  warningBoxMessage: {
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },

  warningButton: {
    width: '100%',
    backgroundColor: '#1976D2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  warningButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  navigationButtons: { // nexta and previous buttons container
    position: "absolute",
    bottom: 90,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  navButton: {
    flex: 1,
    backgroundColor: "#1976D2",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },

  navText: {
    color: "#fff",
    fontWeight: "bold",
  },

  submitButton: {                //submit button style
    position: 'absolute',
    bottom: 90, // above exit button
    left: 20,
    right: 20,
    backgroundColor: '#28A745',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },

  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});