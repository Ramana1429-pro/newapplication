import { PermissionsAndroid, Platform } from 'react-native';

export const requestAudioPermission = async (): Promise<boolean> => {
  // 1. Bypass Android permissions logic if on iOS
  if (Platform.OS === 'ios') {
    return true; 
  }

  try {
    // 2. Request the permission with a rationale (helps if they denied it before)
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: "Microphone Permission Required",
        message: "This test requires microphone access to proctor the environment.",
        buttonNeutral: "Ask Me Later",
        buttonNegative: "Cancel",
        buttonPositive: "OK"
      }
    );

    // 3. Log the EXACT result so we know what the OS is doing
    console.log("Audio Permission Result:", granted);

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn("Permission Error:", err);
    return false;
  }
};