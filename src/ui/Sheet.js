import React from "react";
import { Reduced } from "./Motion";
import { useTheme, between, grow } from "./theme";
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "./Controls";
import { T } from "./Typography";

function Sheet({ children, close, title, footer, back }) {
  const reduced = React.useContext(Reduced);
  const { white, paper, line } = useTheme();
  return (
    <Modal
      visible
      testID={"sheet-" + title}
      transparent
      animationType={reduced ? "none" : "slide"}
      onRequestClose={back || close}
    >
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: "#071D1D80",
          justifyContent: "flex-end",
        }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          onPress={close}
          style={{ flex: 1 }}
        />
        <SafeAreaView
          edges={["bottom"]}
          style={{
            backgroundColor: white,
            maxHeight: "92%",
            width: "100%",
            maxWidth: 650,
            alignSelf: "center",
            borderTopLeftRadius: 25,
            borderTopRightRadius: 25,
          }}
        >
          <View
            style={{
              ...between,
              padding: 20,
              paddingBottom: 14,
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderColor: line,
            }}
          >
            {back && (
              <Icon label="Back to settings" n="chevron-left" on={back} />
            )}
            <T
              display
              b
              s={25}
              accessibilityRole="header"
              style={grow}
              numberOfLines={2}
              adjustsFontSizeToFit
            >
              {title}
            </T>
            <Icon n="x" bg={paper} on={close} label="Close" />
          </View>
          <ScrollView
            style={{ flexShrink: 1 }}
            key={title}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: 20,
              paddingTop: 16,
              gap: 14,
              paddingBottom: footer ? 12 : 28,
            }}
          >
            {children}
          </ScrollView>
          {footer && (
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderColor: line,
              }}
            >
              {footer}
            </View>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export { Sheet };
