import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";

type UploadPhoto = {
    uri: string;
    width: number;
    height: number;
    fileName: string;
    mimeType: string;
    size: number;
};

const MAX_SIZE = 500 * 1024; // 500 KB

const PhotoUpload = forwardRef(function PhotoUpload({
    value,
    onChange,
    onNext,
    onBack,
    onValidityChange
}: {
    value?: UploadPhoto | null;
    onChange: (data: any, isValid: boolean) => void;
    onNext: () => void;
    onBack: () => void;
    onValidityChange?: (valid: boolean) => void;
}, ref) {

    const [photo, setPhoto] = useState<UploadPhoto | null>(value || null);

    useEffect(() => {
        onValidityChange?.(!!photo);
    }, [photo]);

    /* ---------------- FILE SIZE HELPER ---------------- */
    const getFileSize = async (uri: string) => {
        const info = await FileSystem.getInfoAsync(uri);

        if (!info.exists || info.isDirectory) {
            throw new Error("File not found");
        }

        return info.size ?? 0;
    };

    /* ---------------- COMPRESS IMAGE UNTIL <500KB ---------------- */
    const compressImageUnderLimit = async (uri: string) => {
        let compress = 0.9;

        let result = await ImageManipulator.manipulateAsync(
            uri,
            [],
            { compress, format: ImageManipulator.SaveFormat.JPEG }
        );

        let fileSize = await getFileSize(result.uri);

        while (fileSize > MAX_SIZE && compress > 0.1) {
            compress -= 0.1;

            result = await ImageManipulator.manipulateAsync(
                uri,
                [],
                { compress, format: ImageManipulator.SaveFormat.JPEG }
            );

            fileSize = await getFileSize(result.uri);
        }

        return { result, size: fileSize };
    };

    /* ---------------- IMAGE PICKER ---------------- */
    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
            Alert.alert("Permission required", "Please allow gallery access.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (result.canceled) return;

        const asset = result.assets[0];

        // Validate extension
        const ext = asset.uri.split(".").pop()?.toLowerCase();
        if (!["jpg", "jpeg", "png"].includes(ext || "")) {
            Alert.alert("Invalid file", "Only JPG and PNG images are allowed.");
            return;
        }

        try {
            const { result: compressed, size } =
                await compressImageUnderLimit(asset.uri);

            setPhoto({
                uri: compressed.uri,
                width: compressed.width,
                height: compressed.height,
                fileName: `photo_${Date.now()}.jpg`,
                mimeType: "image/jpeg",
                size: size,
            });

        } catch {
            Alert.alert("Error", "Image processing failed.");
        }
    };

    /* ---------------- SEND FILE TO PARENT ---------------- */
    useImperativeHandle(ref, () => ({
        commit() {
            if (!photo) return;

            const file = {
                uri: photo.uri,
                name: photo.fileName,
                type: photo.mimeType,
                size: photo.size,
            };

            onChange(file, true);
        },
    }));

    return (
        <View style={styles.card}>
            <Text style={styles.stepTitle}>Upload Photo</Text>

            <View style={styles.photoContainer}>
                {photo ? (
                    <Image source={{ uri: photo.uri }} style={styles.photo} />
                ) : (
                    <View style={styles.noPhoto}>
                        <Text style={styles.icon}>🖼</Text>
                        <Text>No Image</Text>
                    </View>
                )}
            </View>

            <Pressable style={styles.uploadBtn} onPress={pickImage}>
                <Text style={styles.uploadText}>Upload Photo</Text>
            </Pressable>

            <Text style={styles.note}>
                Only JPG/PNG allowed. Max size 500KB.
            </Text>

            <View style={styles.actions}>
                <Pressable style={styles.backBtn} onPress={onBack}>
                    <Text>Back</Text>
                </Pressable>

                <Pressable style={styles.nextBtn} onPress={onNext}>
                    <Text style={{ color: "#fff" }}>Next</Text>
                </Pressable>
            </View>
        </View>
    );
});

export default PhotoUpload;

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 8,
        elevation: 2,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#1b5e20",
        marginBottom: 12,
    },
    photoContainer: {
        height: 180,
        borderWidth: 1,
        borderColor: "#cfd8dc",
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
        backgroundColor: "#f9f9f9",
    },
    photo: {
        width: "100%",
        height: "100%",
        borderRadius: 6,
    },
    noPhoto: {
        alignItems: "center",
    },
    icon: {
        fontSize: 32,
        marginBottom: 6,
    },
    uploadBtn: {
        backgroundColor: "#2e7d32",
        padding: 10,
        borderRadius: 6,
        alignItems: "center",
    },
    uploadText: {
        color: "#fff",
        fontWeight: "bold",
    },
    note: {
        fontSize: 12,
        color: "#555",
        marginTop: 8,
    },
    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 16,
    },
    backBtn: {
        padding: 10,
        backgroundColor: "#e0e0e0",
        borderRadius: 6,
        width: "45%",
        alignItems: "center",
    },
    nextBtn: {
        padding: 10,
        backgroundColor: "#2e7d32",
        borderRadius: 6,
        width: "45%",
        alignItems: "center",
    },
});
