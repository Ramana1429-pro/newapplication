import { PermissionsAndroid } from "react-native";

export const requestAppPermissions = async () => {
  try {
    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ]);

    return {
      mic: result["android.permission.RECORD_AUDIO"],
    };
  } catch (err) {
    console.warn(err);
    return null;
  }
};