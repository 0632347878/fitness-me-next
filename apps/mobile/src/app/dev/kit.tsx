import { Redirect } from "expo-router";
import { useState, type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import {
  AppHeader,
  FmBadge,
  FmBtn,
  FmEmpty,
  FmPageLoader,
  FmText,
  Icon,
} from "../../components/fm";
import { ScreenLayout } from "../../components/shell/ScreenLayout";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/shell/states";
import { SettingsProvider } from "../../lib/settings-context";
import {
  FButton,
  FInput,
  GhostButton,
  Logo,
} from "../../features/auth/components/AuthPrimitives";
import { palettes, useTheme } from "../../theme";

// Dev-only gallery of the slice 2 primitives (not shipped: redirects in release).
export default function DevKit() {
  if (!__DEV__) {
    return <Redirect href="/" />;
  }
  return <KitScreen />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <FmText font="display" weight={700} style={{ color: colors.textSub, fontSize: 13 }}>
        {title}
      </FmText>
      {children}
    </View>
  );
}

const ICONS = Object.entries(Icon);
const WEIGHTS = [300, 400, 500, 600, 650, 700, 800, 900];

function KitScreen() {
  const { colors, theme, toggle } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
    >
      <Section title="Theme">
        <FmBtn variant="ghost" onPress={toggle}>
          {`Theme: ${theme} (tap to toggle)`}
        </FmBtn>
      </Section>

      <Section title="Icons (16)">
        <View style={styles.wrap}>
          {ICONS.map(([name, Comp]) => (
            <View key={name} style={styles.iconCell}>
              <Comp c={colors.textPrimary} />
              <FmText style={{ color: colors.textSub, fontSize: 10 }}>{name}</FmText>
            </View>
          ))}
        </View>
      </Section>

      <Section title="FmBtn variants x sizes">
        {(["primary", "ghost", "danger", "muted"] as const).map((variant) => (
          <View key={variant} style={styles.wrap}>
            {(["sm", "md", "lg"] as const).map((size) => (
              <FmBtn key={size} variant={variant} size={size}>
                {`${variant} ${size}`}
              </FmBtn>
            ))}
          </View>
        ))}
        <View style={styles.wrap}>
          <FmBtn disabled>Disabled</FmBtn>
          <FmBtn loading>Loading</FmBtn>
          <FmBtn variant="ghost" loading>
            Loading
          </FmBtn>
          <FmBtn>
            <Icon.Plus s={14} />
            With icon
          </FmBtn>
        </View>
      </Section>

      <Section title="FmBadge">
        <View style={styles.wrap}>
          <FmBadge cat="STRENGTH" />
          <FmBadge cat="CARDIO" />
          <FmBadge cat="FLEXIBILITY" />
          <FmBadge cat="MOBILITY" />
          <FmBadge cat="OTHER" />
          <FmBadge cat="STRENGTH" label="Custom label" />
        </View>
      </Section>

      <Section title="AppHeader">
        <AppHeader title="Repwise" />
        <AppHeader
          title="Repwise"
          right={<Icon.Flame c={colors.accent} />}
        />
        <AppHeader title="Repwise" onAccountClick={() => {}} />
        <AppHeader
          title="Repwise"
          right={<Icon.Flame c={colors.accent} />}
          onAccountClick={() => {}}
        />
      </Section>

      <Section title="FmPageLoader (120px box)">
        <View style={{ height: 120 }}>
          <FmPageLoader />
        </View>
      </Section>

      <Section title="FmEmpty">
        <FmEmpty icon={Icon.Dumbbell} title="No workouts" body="Start your first workout." />
        <FmEmpty
          icon={Icon.Calendar}
          title="No plan"
          body="Create a program to get started."
          action={<FmBtn size="sm">Create</FmBtn>}
        />
      </Section>

      <Section title="ScreenLayout + states (slice 3)">
        <SettingsProvider>
          <View style={{ height: 260 }}>
            <ScreenLayout title="Layout" onRefresh={async () => {}}>
              <FmText>Pull to refresh</FmText>
            </ScreenLayout>
          </View>
        </SettingsProvider>
        <View style={{ height: 160 }}>
          <LoadingState />
        </View>
        <View style={{ height: 240 }}>
          <EmptyState icon={Icon.Dumbbell} title="Empty" body="Nothing here." />
        </View>
        <View style={{ height: 260 }}>
          <ErrorState
            title="Error"
            body="Something went wrong."
            onRetry={() => {}}
            retryLabel="Retry"
          />
        </View>
      </Section>

      <Section title="FmText weights">
        <View>
          <FmText font="display" weight={700} style={styles.sample}>
            Display 700 (600 maps here)
          </FmText>
          <FmText font="display" weight={800} style={styles.sample}>
            Display 800 (900Black)
          </FmText>
          {WEIGHTS.map((weight) => (
            <FmText key={weight} weight={weight} style={styles.sample}>
              Body {weight}
            </FmText>
          ))}
        </View>
      </Section>

      <Section title="Auth primitives (always dark)">
        <View style={[styles.authBox, { backgroundColor: palettes.dark.bg }]}>
          <Logo />
          <FInput
            id="kit-email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <FInput
            id="kit-email-error"
            label="Email"
            type="email"
            value="bad"
            onChangeText={() => {}}
            error="Invalid email"
          />
          <FInput
            id="kit-password"
            label="Password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
          />
          <FButton onPress={() => {}}>Sign in</FButton>
          <FButton loading loadingLabel="Signing in">
            Sign in
          </FButton>
          <GhostButton onPress={() => {}}>Create account</GhostButton>
        </View>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 24, paddingBottom: 48 },
  section: { gap: 10 },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
  iconCell: { alignItems: "center", gap: 4, width: 64 },
  sample: { fontSize: 18 },
  authBox: { padding: 20, gap: 12, borderRadius: 12 },
});
