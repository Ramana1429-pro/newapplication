// import React from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   Image,
//   FlatList,
//   TouchableOpacity,
// } from "react-native";
// import { useNavigation, useRoute } from "@react-navigation/native";

// export default function PreviewScreen() {
//   const navigation = useNavigation<any>();
//   const route = useRoute<any>();

//   const logs = route.params?.logs || [];

//   // ✅ NEW STATE
//   const [selectedImage, setSelectedImage] = React.useState<string | null>(null);

//   const goHome = () => {
//     navigation.reset({
//       index: 0,
//       routes: [{ name: "Home" }],
//     });
//   };

//   const renderItem = ({ item, index }: any) => (
//     <View style={styles.imageContainer}>
//       <Text style={styles.imageLabel}>Log {index + 1}</Text>

//       {/* UI Screenshot */}
//       <Text style={styles.sectionTitle}>UI Capture</Text>
//       <TouchableOpacity onPress={() => setSelectedImage(item.ui)}>
//         <Image source={{ uri: item.ui }} style={styles.uiImageFull} />
//       </TouchableOpacity>

//       {/* Camera Screenshot */}
//       {item.face && (
//         <>
//           <Text style={styles.sectionTitle}>Camera Capture</Text>
//           <TouchableOpacity onPress={() => setSelectedImage(item.face)}>
//             <Image
//               source={{
//                 uri: item.face.startsWith("file://")
//                   ? item.face
//                   : `file://${item.face}`,
//               }}
//               style={styles.faceImageFull}
//             />
//           </TouchableOpacity>
//         </>
//       )}
//     </View>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.header}>Proctoring Logs</Text>
//       <Text style={styles.subHeader}>
//         Total Captures: {logs.length}
//       </Text>

//       {logs.length === 0 ? (
//         <View style={styles.emptyContainer}>
//           <Text style={styles.emptyText}>No logs were taken.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={logs}
//           keyExtractor={(item, index) => index.toString()}
//           renderItem={renderItem}
//           contentContainerStyle={styles.listContainer}
//         />
//       )}

//       <TouchableOpacity style={styles.homeButton} onPress={goHome}>
//         <Text style={styles.homeText}>Return Home</Text>
//       </TouchableOpacity>

//       {/* ✅ FULL SCREEN VIEW */}
//       {selectedImage && (
//         <View style={styles.fullScreenOverlay}>
//           <TouchableOpacity
//             style={styles.fullScreenOverlay}
//             onPress={() => setSelectedImage(null)}
//           >
//             <Image source={{ uri: selectedImage }} style={styles.fullImage} />
//           </TouchableOpacity>
//         </View>
//       )}
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F9FAFB" },

//   header: {
//     fontSize: 26,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginTop: 20,
//     color: "#111",
//   },

//   subHeader: {
//     fontSize: 16,
//     textAlign: "center",
//     marginBottom: 20,
//     color: "#555",
//   },

//   listContainer: {
//     paddingHorizontal: 20,
//     paddingBottom: 100,
//   },

//   imageContainer: {
//     marginBottom: 20,
//     backgroundColor: "#FFF",
//     padding: 10,
//     borderRadius: 12,
//     elevation: 3,
//   },

//   imageLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     marginBottom: 8,
//     color: "#333",
//   },

//   sectionTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     marginTop: 10,
//     marginBottom: 5,
//     color: "#444",
//   },

//   uiImageFull: {
//     width: "100%",
//     height: 300,
//     borderRadius: 10,
//     backgroundColor: "#000",
//   },

//   faceImageFull: {
//     width: "100%",
//     height: 200,
//     borderRadius: 10,
//     marginTop: 5,
//     backgroundColor: "#000",
//   },

//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   emptyText: {
//     fontSize: 18,
//     color: "#888",
//   },

//   homeButton: {
//     position: "absolute",
//     bottom: 30,
//     left: 20,
//     right: 20,
//     backgroundColor: "#2563EB",
//     paddingVertical: 15,
//     borderRadius: 14,
//     alignItems: "center",
//   },

//   homeText: {
//     color: "#FFF",
//     fontSize: 16,
//     fontWeight: "bold",
//   },

//   // ✅ NEW STYLES
//   fullScreenOverlay: {
//     position: "absolute",
//     top: 0,
//     bottom: 0,
//     left: 0,
//     right: 0,
//     backgroundColor: "rgba(0,0,0,0.9)",
//     justifyContent: "center",
//     alignItems: "center",
//     zIndex: 1000,
//   },

//   fullImage: {
//     width: "95%",
//     height: "80%",
//     resizeMode: "contain",
//   },
// });

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";

export default function PreviewScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const logs = route.params?.logs || [];

  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);

  const goHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: "Home" }],
    });
  };

  const getUri = (uri: string) => {
    if (!uri) return "";
    return uri.startsWith("file://") ? uri : `file://${uri}`;
  };

  const renderItem = ({ item, index }: any) => (
    <View style={styles.imageContainer}>
      <Text style={styles.imageLabel}>Log {index + 1}</Text>

      {/* UI Screenshot */}
      <Text style={styles.sectionTitle}>UI Capture</Text>
      <TouchableOpacity onPress={() => setSelectedImage(getUri(item.ui))}>
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: getUri(item.ui) }}
            style={styles.uiImageFull}
          />
        </View>
      </TouchableOpacity>

      {/* Camera Screenshot */}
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

      {/* FULL SCREEN VIEW */}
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
}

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

  // 👇 NEW wrapper to improve UI brightness perception
  imageWrapper: {
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
  },

  uiImageFull: {
    width: "100%",
    height: 300,
    resizeMode: "cover", // ✅ FIXED (was causing dark look)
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
});