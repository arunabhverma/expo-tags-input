import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import Color from "color";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputKeyPressEvent,
  TextInputSubmitEditingEvent,
  View,
} from "react-native";
import Animated, {
  FadeOut,
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export default function Main() {
  const theme = useTheme();
  const [text, setText] = useState<string>("");
  const [tags, setTags] = useState<{ id: string; text: string }[]>([]);
  const tagChangeValue = useSharedValue(0);
  const prevLength = useRef(0);

  useEffect(() => {
    if (prevLength.current < tags.length) {
      tagChangeValue.value = withTiming(1, { duration: 300 }, (isFinished) => {
        if (isFinished) {
          scheduleOnRN(setText, "");
          tagChangeValue.value = withTiming(0, { duration: 150 });
        }
      });
    }
  }, [tagChangeValue, tags.length]);

  const onChangeText = (text: string) => {
    const lastChar = text.slice(-1);
    if (lastChar === " " && text.trim() !== "") {
      setTags((prev) => [
        ...prev,
        {
          id: `${prev.length}`,
          text: text.trim(),
        },
      ]);
    } else {
      setText(text);
    }
  };

  const onKeyPress = useCallback(
    (e: TextInputKeyPressEvent) => {
      if (e.nativeEvent.key === "Backspace" && text === "") {
        setTags((prev) => prev.slice(0, -1));
      }
    },
    [text]
  );

  const onSubmitEditing = useCallback((e: TextInputSubmitEditingEvent) => {
    const text = e.nativeEvent.text;
    if (text.trim() !== "") {
      setTags((prev) => [...prev, { id: `${prev.length}`, text: text }]);
    }
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(tagChangeValue.value, [0, 1], [1, 0]),
    };
  });

  const removeTag = useCallback((id: string) => {
    setTags((prev) => prev.filter((tag) => tag.id !== id));
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={styles.mainInputContainer}
        layout={LinearTransition.springify().mass(1).damping(25).stiffness(180)}
      >
        <Animated.View
          style={[
            styles.textInputContainer,
            {
              backgroundColor: theme.colors.primary,
            },
          ]}
          layout={LinearTransition.springify()
            .mass(1)
            .damping(25)
            .stiffness(180)}
        >
          {tags.map(({ id, text }) => (
            <Animated.View
              key={id}
              style={[
                styles.tag,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                },
              ]}
              layout={LinearTransition.springify()
                .mass(1)
                .damping(25)
                .stiffness(180)}
              exiting={FadeOut.delay(300)
                .springify()
                .mass(1)
                .damping(25)
                .stiffness(180)}
            >
              <Text
                style={[styles.tagText, { color: theme.colors.text }]}
                numberOfLines={1}
              >
                {text}
              </Text>
              <Pressable
                onPress={() => removeTag(id)}
                style={({ pressed }) => [
                  styles.closeButton,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: Color(theme.colors.card)
                      .darken(pressed ? 0.1 : 0)
                      .toString(),
                  },
                ]}
              >
                <Ionicons
                  name="close-outline"
                  size={15}
                  color={theme.colors.primary}
                />
              </Pressable>
            </Animated.View>
          ))}
          <Animated.View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.colors.background,
                borderColor: theme.colors.border,
                borderWidth: StyleSheet.hairlineWidth,
              },
            ]}
            layout={LinearTransition.springify()
              .mass(1)
              .damping(25)
              .stiffness(180)}
          >
            <AnimatedTextInput
              layout={LinearTransition.springify()
                .mass(1)
                .damping(25)
                .stiffness(180)}
              style={[
                styles.textInput,
                {
                  backgroundColor: theme.colors.background,
                  color: theme.colors.text,
                },
                animatedStyle,
              ]}
              value={text}
              onChangeText={onChangeText}
              autoCapitalize="none"
              onKeyPress={onKeyPress}
              onSubmitEditing={onSubmitEditing}
            />
          </Animated.View>
        </Animated.View>
        <Animated.View
          style={[
            styles.buttonContainer,
            { backgroundColor: theme.colors.primary },
          ]}
          layout={LinearTransition.springify()
            .mass(1)
            .damping(25)
            .stiffness(180)}
        >
          <FontAwesome6
            name="arrow-right"
            size={16}
            color={theme.colors.card}
            style={{
              transform: [{ rotate: "-45deg" }],
            }}
          />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mainInputContainer: {
    flexDirection: "row",
    gap: 2,
    flexWrap: "wrap",
    borderRadius: 18,
    alignItems: "flex-end",
  },
  textInputContainer: {
    width: "75%",
    flexDirection: "row",
    gap: 2,
    flexWrap: "wrap",
    borderRadius: 16,
    padding: 1,
    overflow: "hidden",
  },
  tag: {
    paddingVertical: 5,
    paddingLeft: 15,
    paddingRight: 2,
    borderRadius: 15,
    minWidth: 29,
    height: 29,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: StyleSheet.hairlineWidth,
  },
  inputContainer: {
    flex: 1,
    minWidth: 29,
    height: 29,
    borderRadius: 15,
  },
  textInput: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 15,
    minWidth: 29,
    height: 29,
    fontWeight: "500",
  },
  buttonContainer: {
    width: 30,
    height: 30,
    margin: 2,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
  },
  tagText: {
    fontWeight: "500",
  },
  closeButton: {
    width: 25,
    height: 25,
    borderRadius: 99,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
});
