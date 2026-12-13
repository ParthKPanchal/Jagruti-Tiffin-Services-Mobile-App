// Home screen (logged-in users only).
// Shows the business name and tagline, then today's menu loaded from the
// Supabase `menu_items` table. Pull down on the list to refresh it.

import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Business } from '@/constants/business';
import { BottomTabInset, Brand, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { fetchTodaysMenu, formatPrice, type MenuItem } from '@/lib/menu';
import { supabase } from '@/lib/supabase';

const LOAD_ERROR = "Couldn't load the menu. Check your internet and try again.";

export default function HomeScreen() {
  const { session } = useAuth();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true); // first load (big spinner)
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [error, setError] = useState<string | null>(null);

  // The name was saved at sign-up; fall back to the email if it's missing.
  const name = session?.user.user_metadata?.name ?? session?.user.email;

  // e.g. "Saturday, 13 December"
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // Load the menu once when the screen first opens.
  useEffect(() => {
    fetchTodaysMenu()
      .then(setMenu)
      .catch(() => setError(LOAD_ERROR))
      .finally(() => setLoading(false));
  }, []);

  // Pull-to-refresh and the "Try again" button load the menu again.
  async function handleRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      setMenu(await fetchTodaysMenu());
    } catch {
      setError(LOAD_ERROR);
    }
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.page} edges={['top']}>
      <FlatList
        data={menu}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MenuCard item={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        // Everything above the menu cards:
        ListHeaderComponent={
          <View>
            {/* Orange banner with business name + tagline */}
            <View style={styles.banner}>
              <View style={styles.bannerTop}>
                <Text style={styles.greeting}>Namaste, {name} 👋</Text>
                <Pressable onPress={() => supabase.auth.signOut()} hitSlop={8}>
                  <Text style={styles.logout}>Log out</Text>
                </Pressable>
              </View>
              <Text style={styles.businessName}>🍱 {Business.name}</Text>
              <Text style={styles.tagline}>{Business.tagline}</Text>
            </View>

            <Text style={styles.sectionTitle}>Today&apos;s Menu</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
        }
        // Shown instead of cards when the list is empty:
        ListEmptyComponent={
          <MenuStatus loading={loading} error={error} onRetry={handleRefresh} />
        }
      />
    </SafeAreaView>
  );
}

/** One dish on the menu: photo (or 🍱 placeholder), name, description, price. */
function MenuCard({ item }: { item: MenuItem }) {
  return (
    <View style={styles.card}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.cardImage} contentFit="cover" />
      ) : (
        <View style={[styles.cardImage, styles.imagePlaceholder]}>
          <Text style={styles.placeholderEmoji}>🍱</Text>
        </View>
      )}

      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        {item.description ? <Text style={styles.cardDescription}>{item.description}</Text> : null}
        <Text style={styles.cardPrice}>{formatPrice(item.price)}</Text>
      </View>
    </View>
  );
}

/** Loading spinner, error message with a Retry button, or "no items" text. */
function MenuStatus({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  if (loading) {
    return <ActivityIndicator size="large" color={Brand.orange} style={styles.status} />;
  }
  if (error) {
    return (
      <View style={styles.status}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable onPress={onRetry} style={styles.retryButton}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }
  return <Text style={[styles.status, styles.emptyText]}>No items on today&apos;s menu yet.</Text>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Brand.cream },
  list: {
    padding: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four, // leave room for the tab bar
    gap: Spacing.three,
    width: '100%',
    maxWidth: 700, // keeps cards readable on web / tablets
    alignSelf: 'center',
  },

  // Banner
  banner: {
    backgroundColor: Brand.orange,
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  bannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  greeting: { color: Brand.white, fontSize: 15, flexShrink: 1 },
  logout: { color: Brand.white, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  businessName: { color: Brand.white, fontSize: 26, fontWeight: '800' },
  tagline: { color: Brand.white, fontSize: 15, fontStyle: 'italic', opacity: 0.95 },

  // "Today's Menu" heading
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Brand.green,
    marginTop: Spacing.four,
  },
  date: { fontSize: 14, color: Brand.textMuted, marginBottom: Spacing.one },

  // Menu card
  card: {
    flexDirection: 'row',
    backgroundColor: Brand.white,
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardImage: { width: 80, height: 80, borderRadius: 12 },
  imagePlaceholder: {
    backgroundColor: Brand.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: { fontSize: 36 },
  cardBody: { flex: 1, gap: Spacing.one },
  cardName: { fontSize: 17, fontWeight: '700', color: Brand.text },
  cardDescription: { fontSize: 14, color: Brand.textMuted, lineHeight: 19 },
  cardPrice: { fontSize: 17, fontWeight: '800', color: Brand.green, marginTop: Spacing.one },

  // Loading / error / empty
  status: { marginTop: Spacing.five, alignItems: 'center', gap: Spacing.three },
  errorText: { color: Brand.error, fontSize: 15, textAlign: 'center' },
  emptyText: { color: Brand.textMuted, fontSize: 15, textAlign: 'center' },
  retryButton: {
    backgroundColor: Brand.orange,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: Spacing.four,
  },
  retryText: { color: Brand.white, fontWeight: '700' },
});
