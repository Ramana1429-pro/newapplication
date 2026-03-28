import * as React from "react";
import { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Image,
    FlatList,
    TouchableOpacity,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";
import { Linking } from 'react-native';
type Props = NativeStackScreenProps<RootStackParamList, "Preview">;
import RNFS from 'react-native-fs';
import { playRecording, stopPlaying } from '../utils/audioRecorder';


const PreviewScreen = ({ route, navigation }: Props) => {
    const { logs, audio } = route.params;

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const goHome = () => {
        navigation.reset({
            index: 0,
            routes: [{ name: "Home" }],
        });
    };

    // const playAudioExternally = async () => {
    //     if (!audio) return;

    //     const uri = audio.startsWith('file://') ? audio : `file://${audio}`;

    //     console.log("Audio path:", audio);

    //     try {
    //         await Linking.openURL(uri);
    //     } catch (error) {
    //         console.log('Cannot open audio:', error);
    //     }
    // };

    const playAudioInApp = async () => {
        if (!audio) return;

        // If it's already playing, stop it
        if (isPlaying) {
            await stopPlaying();
            setIsPlaying(false);
            return;
        }

        setIsPlaying(true);

        // Start playing the audio
        await playRecording(audio);

        // Reset the button state after a few seconds (adjust time as needed)
        setTimeout(() => {
            setIsPlaying(false);
            stopPlaying();
        }, 15000); // Stops and resets button after 15 seconds
    };

    const getUri = (uri: string) => {
        if (!uri) return "";
        return uri.startsWith("file://") ? uri : `file://${uri}`;
    };

    const renderItem = ({ item, index }: any) => (
        <View style={styles.imageContainer}>
            <Text style={styles.imageLabel}>Log {index + 1}</Text>

            <Text style={styles.sectionTitle}>UI Capture</Text>
            <TouchableOpacity onPress={() => setSelectedImage(getUri(item.ui))}>
                <View style={styles.imageWrapper}>
                    <Image
                        source={{ uri: getUri(item.ui) }}
                        style={styles.uiImageFull}
                    />
                </View>
            </TouchableOpacity>

            {item.face && (
                <>
                    <Text style={styles.sectionTitle}>Camera Capture</Text>
                    <TouchableOpacity onPress={() => setSelectedImage(getUri(item.face))}>
                        <Image
                            source={{ uri: getUri(item.face) }}
                            style={styles.faceImageFull}
                        />
                    </TouchableOpacity>
                </>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.header}>Proctoring Logs</Text>

            <Text style={styles.subHeader}>
                Total Captures: {logs.length}
            </Text>

            {/*start and stop audio recording*/}
            <TouchableOpacity
                style={[styles.audioButton, isPlaying && { backgroundColor: '#9CA3AF' }]}
                onPress={playAudioInApp}
            >
                <Text style={styles.audioText}>
                    {isPlaying ? "🔊 Playing..." : "🎧 Listen Recording"}
                </Text>
            </TouchableOpacity>

            {logs.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No logs were taken.</Text>
                </View>
            ) : (
                <FlatList
                    data={logs}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            <TouchableOpacity style={styles.homeButton} onPress={goHome}>
                <Text style={styles.homeText}>Return Home</Text>
            </TouchableOpacity>

            {selectedImage && (
                <View style={styles.fullScreenOverlay}>
                    <TouchableOpacity
                        style={styles.fullScreenOverlay}
                        onPress={() => setSelectedImage(null)}
                    >
                        <Image source={{ uri: selectedImage }} style={styles.fullImage} />
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

export default PreviewScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F9FAFB" },

    header: {
        fontSize: 26,
        fontWeight: "bold",
        textAlign: "center",
        marginTop: 20,
        color: "#111",
    },

    subHeader: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 20,
        color: "#555",
    },

    listContainer: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    imageContainer: {
        marginBottom: 20,
        backgroundColor: "#FFF",
        padding: 10,
        borderRadius: 12,
        elevation: 3,
    },

    imageLabel: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        color: "#333",
    },

    sectionTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginTop: 10,
        marginBottom: 5,
        color: "#444",
    },

    // NEW wrapper to improve UI brightness perception
    imageWrapper: {
        backgroundColor: "#fff",
        borderRadius: 10,
        overflow: "hidden",
    },

    uiImageFull: {
        width: "100%",
        height: 300,
        resizeMode: "cover", // FIXED (was causing dark look)
    },

    faceImageFull: {
        width: "100%",
        height: 200,
        borderRadius: 10,
        marginTop: 5,
        resizeMode: "cover",
    },

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    emptyText: {
        fontSize: 18,
        color: "#888",
    },

    homeButton: {
        position: "absolute",
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: "#2563EB",
        paddingVertical: 15,
        borderRadius: 14,
        alignItems: "center",
    },

    homeText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "bold",
    },

    fullScreenOverlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(0,0,0,0.95)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
    },

    fullImage: {
        width: "95%",
        height: "80%",
        resizeMode: "contain",
    },

    audioButton: {
        marginHorizontal: 20,
        marginBottom: 10,
        backgroundColor: "#16A34A",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
    },

    audioText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "bold",
    },

});