import React, { useCallback, useState } from "react";
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    StatusBar,
    BackHandler,
    Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Animated, { useSharedValue, useAnimatedStyle, interpolate, withTiming, withSpring, withDelay } from "react-native-reanimated";
import Svg, { Image, Ellipse, ClipPath } from "react-native-svg";
import Loading from "../component/Loading";

export default function Login() {
    const navigation = useNavigation();

    // Back button handler
    useFocusEffect(
        useCallback(() => {
            const backAction = () => {
                Alert.alert(
                    'Exit App',
                    'Are you sure you want to exit?',
                    [
                        { text: 'No', onPress: () => null, style: 'cancel' },
                        { text: 'Yes', onPress: () => BackHandler.exitApp() },
                    ],
                    { cancelable: false }
                );
                return true;
            };

            const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
            return () => backHandler.remove();
        }, [])
    );

    StatusBar.setBarStyle('dark-content', true);
    StatusBar.setBackgroundColor('#afafaf');

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Animation states
    const imagePosition = useSharedValue(1);
    const formButtonScale = useSharedValue(1);

    const imageAnimatedStyle = useAnimatedStyle(() => {
        const interpolation = interpolate(imagePosition.value, [0, 1], [-400, 0]);
        return { transform: [{ translateY: withTiming(interpolation, { duration: 1000 }) }] };
    });

    const buttonsAnimatedStyle = useAnimatedStyle(() => {
        const interpolation = interpolate(imagePosition.value, [0, 1], [250, 0]);
        return { opacity: withTiming(imagePosition.value, { duration: 500 }), transform: [{ translateY: withTiming(interpolation, { duration: 1000 }) }] };
    });

    const formAnimatedStyle = useAnimatedStyle(() => ({
        opacity: imagePosition.value === 0 ? withDelay(400, withTiming(1, { duration: 800 })) : withTiming(0, { duration: 300 }),
    }));

    const formButtonAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: formButtonScale.value }] }));

    // New API login
    const login = async () => {
        if (!username || !password) {
            Alert.alert('Validation Required', 'Fill Username & Password');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("https://sales.tranzol.com/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    Username: username,
                    Password: password
                }),
            });

            const data = await response.json();

            if (data.success) {
                // Save token in AsyncStorage
                await AsyncStorage.setItem("token", data.token);
                await AsyncStorage.setItem("username", username);

                console.log('Login Success, Token:', data.token);
                formButtonScale.value = withSpring(1.5);
                setLoading(false);

                navigation.replace('DrawerNavigation');
            } else {
                setLoading(false);
                Alert.alert("Login Failed", "Invalid Username or Password");
            }
        } catch (error) {
            console.error("Login Error:", error);
            setLoading(false);
            Alert.alert("Server Error", "Something went wrong!");
        }
    };

    const loginHandler = () => {
        imagePosition.value = 0;
    };

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Animated.View style={[styles.imageContainer, imageAnimatedStyle]}>
                <Svg height="100%" width="100%">
                    <ClipPath id="clipPathId">
                        <Ellipse cx="50%" rx="100%" ry="100%" />
                    </ClipPath>
                    <Image
                        href={require('../assets/splash.jpg')}
                        width="100%"
                        height="100%"
                        preserveAspectRatio="xMidYMid slice"
                        clipPath="url(#clipPathId)"
                    />
                </Svg>
            </Animated.View>

            <Animated.View style={[styles.buttonContainer, buttonsAnimatedStyle]}>
                <TouchableOpacity onPress={loginHandler}>
                    <Text style={{ color: 'white', fontSize: 18 }}>Login</Text>
                </TouchableOpacity>
            </Animated.View>

            {loading && <Loading />}

            <Animated.View style={[styles.formContainer, formAnimatedStyle]}>
                <TextInput
                    placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                    style={styles.inputField}
                />
                <TextInput
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={styles.inputField}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Text style={{ color: 'blue' }}>{showPassword ? 'Hide' : 'Show'} Password</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={login}>
                    <Animated.View style={[styles.formButton, formButtonAnimatedStyle]}>
                        <Text style={{ color: 'white', fontSize: 18 }}>Login</Text>
                    </Animated.View>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    imageContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    buttonContainer: { marginTop: 20, padding: 10, backgroundColor: 'black', borderRadius: 5 },
    formContainer: { marginTop: 30, width: '80%' },
    inputField: {
        borderColor: 'gray',
        padding: 10,
        borderRadius: 15,
        marginBottom: 20,
        backgroundColor: 'white',
        color: 'black',
        elevation: 4
    },
    formButton: { padding: 15, backgroundColor: 'black', borderRadius: 5, alignItems: 'center' },
});
