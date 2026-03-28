import AudioRecorderPlayer, { 
  AudioEncoderAndroidType, 
  AudioSourceAndroidType, 
  AVEncoderAudioQualityIOSType 
} from 'react-native-nitro-sound'; 
import RNFS from 'react-native-fs';

// Nitro is pre-initialized, no "new" keyword needed
const audioRecorderPlayer = AudioRecorderPlayer;

export const startRecording = async (): Promise<string | null> => {
  try {
    const path = RNFS.CachesDirectoryPath + '/audio_assessment.mp4';

    const audioSet: any = {
      AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
      AudioSourceAndroid: AudioSourceAndroidType.MIC,
      AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.low,
      AVNumberOfChannelsKeyIOS: 1,
      AVFormatIDKeyIOS: 'aac',
    };

    const uri = await audioRecorderPlayer.startRecorder(path, audioSet);
    console.log('Recording started successfully at:', uri);
    return uri;
  } catch (error) {
    console.log('Hardware failed to start recording:', error);
    return null;
  }
};

export const stopRecording = async (): Promise<string | null> => {
  try {
    const result = await audioRecorderPlayer.stopRecorder();
    console.log('Recording stopped at:', result);
    return result;
  } catch (error) {
    console.log('Stop error:', error);
    return null;
  }
};

export const playRecording = async (path: string): Promise<void> => {
  try {
    await audioRecorderPlayer.startPlayer(path);
    console.log('Playing audio from:', path);
  } catch (error) {
    console.log('Playback error:', error);
  }
};

export const stopPlaying = async (): Promise<void> => {
  try {
    await audioRecorderPlayer.stopPlayer();
  } catch (error) {
    console.log('Stop playback error:', error);
  }
};