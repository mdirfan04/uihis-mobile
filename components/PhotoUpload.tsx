import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "./serviceFolder/ThemeContext";
import { useApplicationForm } from "./context/ApplicationFormContext";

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
    onValidityChange
}: {
    value?: UploadPhoto | null;
    onValidityChange?: (valid: boolean) => void;
}, ref) {

    const [photo, setPhoto] = useState<UploadPhoto | null>(value || null);
    const { theme } = useTheme();
    const { updateFields } = useApplicationForm();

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

            updateFields({photo_uri: file.uri, photo_file: file});
        },
    }));

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                },
            ]}
        >
            <Text style={[styles.stepTitle, { color: theme.primary }]}>
                Upload Photo</Text>

            <View
                style={[
                    styles.photoContainer,
                    {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                    },
                ]}
            >

                {photo ? (
                    <Image source={{ uri: photo.uri }} style={styles.photo} />
                ) : (
                    <View style={styles.noPhoto}>
                        <Text style={styles.icon}>📷</Text>
                        <Text style={{ color: theme.placeholder }}>
                            No Photo Selected
                        </Text>
                    </View>

                )}
            </View>

            <Pressable
                style={[
                    styles.uploadBtn,
                    { backgroundColor: theme.primary },
                ]}
                onPress={pickImage}
            >

                <Text style={styles.uploadText}>Upload Photo</Text>
            </Pressable>

            <Text style={[styles.note, { color: theme.placeholder }]}>

                Only JPG/PNG allowed. Max size 500KB.
            </Text>
        </View>
    );
});

export default PhotoUpload;

const styles = StyleSheet.create({
    card: {
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        elevation: 2,
    },

    stepTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 14,
    },

    photoContainer: {
        height: 180,
        borderWidth: 1,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 14,
        overflow: "hidden",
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
        fontSize: 36,
        marginBottom: 8,
    },
    uploadBtn: {
  paddingVertical: 12,
  borderRadius: 10,
  alignItems: "center",
},

uploadText: {
  color: "#fff",
  fontWeight: "bold",
  fontSize: 14,
},
    note: {
        fontSize: 12,
        marginTop: 8,
    },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 16,
    },
    backBtn: {
        padding: 12,
        borderRadius: 8,
        width: "48%",
        alignItems: "center",
    },
    nextBtn: {
        padding: 12,
        borderRadius: 8,
        width: "48%",
        alignItems: "center",
    },
});
