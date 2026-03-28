declare module 'react-native-sound' {
  export default class Sound {
    constructor(
      filename: string,
      basePath: string,
      onError?: (error: any) => void
    );

    play(callback?: (success: boolean) => void): void;
    stop(callback?: () => void): void;
    release(): void;
  }
}