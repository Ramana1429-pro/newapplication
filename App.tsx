import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "./src/screens/HomeScreen"; 
import PermissionScreen from "./src/screens/PermissionScreen";
import TestScreen from "./src/screens/TestScreen";
import PreviewScreen from "./src/screens/PreviewScreen";
import { RootStackParamList } from './src/types/navigation';

// 2. Create the Stack
const Stack = createNativeStackNavigator<RootStackParamList>();
export default function AppNavigator() {
  return (
    // NavigationContainer keeps track of the navigation state
    <NavigationContainer>
      
      {/* Stack.Navigator manages the transition between screens */}
      <Stack.Navigator 
        initialRouteName="Home" 
        screenOptions={{ headerShown: false }} // Hides the default top header bar
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Permission" component={PermissionScreen} />
        <Stack.Screen name="Test" component={TestScreen} />
        
        {/* <-- The new Preview screen is registered here so the app knows where to go! --> */}
        <Stack.Screen name="Preview" component={PreviewScreen} />
        
      </Stack.Navigator>
      
    </NavigationContainer>
  );
}