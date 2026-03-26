import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    PermissionsAndroid,
    Platform,
    TouchableOpacity,
    Alert,
    SafeAreaView,
} from "react-native";
import { Camera } from "react-native-camera-kit";
import Video from "react-native-video";
import { requestAppPermissions } from "../services/permissionService";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

export default function PermissionScreen() {
    const navigation = useNavigation<any>();

    const [hasCameraPermission, setHasCameraPermission] = useState(false);
    const [micGranted, setMicGranted] = useState(false);
    const [speakerStatus, setSpeakerStatus] = useState("Not Tested");
    const [playBeep, setPlayBeep] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [speakerTested, setSpeakerTested] = useState(false);

    /* Camera active only when screen focused */
    useFocusEffect(
        useCallback(() => {
            setCameraActive(true);
            return () => setCameraActive(false);
        }, [])
    );

    /* Permissions */
    useEffect(() => {
        const checkPermissions = async () => {
            if (Platform.OS !== "android") return;

            try {
                const cameraGranted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA
                );

                setHasCameraPermission(
                    cameraGranted === PermissionsAndroid.RESULTS.GRANTED
                );

                const result = await requestAppPermissions();

                if (result) {
                    setMicGranted(
                        result.mic === PermissionsAndroid.RESULTS.GRANTED
                    );
                }
            } catch (error) {
                console.log("Permission error:", error);
            }
        };

        checkPermissions();
    }, []);

    /* Speaker test */
    const testSpeaker = () => {
        setSpeakerStatus("🔊 Playing...");
        setPlayBeep(true);
        setSpeakerTested(false);

        setTimeout(() => {
            setPlayBeep(false);
            setSpeakerStatus("✔ Speaker Working");
            setSpeakerTested(true);
        }, 3000);
    };

    /* Validation */
    const allChecksPassed =
        hasCameraPermission && micGranted && speakerTested;

    const handleStartTest = () => {
        if (!allChecksPassed) {
            Alert.alert(
                "Hardware Validation Failed",
                "Complete all checks before starting."
            );
            return;
        }

        setCameraActive(false);
        navigation.navigate("Test");
    };

    const goHome = () => {
        setCameraActive(false);
        navigation.reset({
            index: 0,
            routes: [{ name: "Home" }],
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.header}>Hardware Check</Text>

            {/* CAMERA */}
            <View style={[styles.card, styles.cameraCard]}>
                <Text style={styles.cardTitle}>📷 Front Camera</Text>

                {hasCameraPermission && cameraActive && (
                    <Camera
                        style={styles.cameraPreview}
                        cameraType={"front" as any}
                        scanBarcode={false}
                    />
                )}
            </View>

            {/* MIC */}
            <View style={[styles.card, styles.smallCard]}>
                <Text style={styles.cardTitle}>🎤 Microphone</Text>
            </View>

            {/* SPEAKER */}
            <View style={[styles.card, styles.smallCard]}>
                <Text style={styles.cardTitle}>🔊 Speaker</Text>

                <TouchableOpacity
                    style={styles.speakerBtn}
                    onPress={testSpeaker}
                >
                    <Text style={styles.speakerText}>Test Speaker</Text>
                </TouchableOpacity>
            </View>

            {/* STATUS */}
            <View style={styles.statusContainer}>
                <Text style={hasCameraPermission ? styles.success : styles.error}>
                    {hasCameraPermission
                        ? "✔ Camera Granted"
                        : "✖ Camera Denied"}
                </Text>

                <Text style={micGranted ? styles.success : styles.error}>
                    {micGranted
                        ? "✔ Microphone Granted"
                        : "✖ Microphone Denied"}
                </Text>

                <Text
                    style={
                        speakerTested
                            ? styles.success
                            : speakerStatus.includes("Playing")
                                ? styles.pending
                                : styles.error
                    }
                >
                    {speakerStatus}
                </Text>
            </View>

            {/* BUTTONS */}
            <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.homeButton} onPress={goHome}>
                    <Text style={styles.homeText}>Go Home</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.startButton,
                        !allChecksPassed && styles.disabledButton,
                    ]}
                    onPress={handleStartTest}
                    disabled={!allChecksPassed}
                >
                    <Text style={styles.startText}>Start Test</Text>
                </TouchableOpacity>
            </View>

            {/* AUDIO FIX */}
            {playBeep && (
                <Video
                    source={{
                        uri: "https://actions.google.com/sounds/v1/alarms/beep_short.ogg",
                    }}
                    paused={false}
                    volume={1.0}
                    style={{ height: 0, width: 0 }}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9FAFB",
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    header: {
        fontSize: 28,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 25,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 15,
        marginBottom: 18,
        elevation: 4,
    },
    cameraCard: { height: 260 },
    smallCard: { height: 110, justifyContent: "center" },
    cardTitle: { fontSize: 18, fontWeight: "600" },
    cameraPreview: { height: 200, borderRadius: 14 },
    speakerBtn: {
        backgroundColor: "#2563EB",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 8,
    },
    speakerText: { color: "#FFF", fontWeight: "600" },
    statusContainer: { marginTop: 10, marginBottom: 20 },
    success: { color: "green", marginBottom: 6 },
    error: { color: "red", marginBottom: 6 },
    pending: { color: "blue", marginBottom: 6 },
    buttonRow: { flexDirection: "row", justifyContent: "space-between" },
    homeButton: {
        backgroundColor: "#DC2626",
        paddingVertical: 12,
        borderRadius: 12,
        width: "48%",
        alignItems: "center",
    },
    startButton: {
        backgroundColor: "#16A34A",
        paddingVertical: 12,
        borderRadius: 12,
        width: "48%",
        alignItems: "center",
    },
    disabledButton: { backgroundColor: "#9CA3AF" },
    homeText: { color: "#FFF" },
    startText: { color: "#FFF" },
});