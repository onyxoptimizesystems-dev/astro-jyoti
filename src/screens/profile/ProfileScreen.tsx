import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Activity,
  Bell,
  BookCheck,
  Crown,
  Globe,
  HelpCircle,
  LogOut,
  Pencil,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { AppText, Avatar, Badge, Card, Divider, FadeInView, ListItem, Screen } from '@/components/common';
import { ROUTES } from '@/navigation/routes';
import { selectUser, useAppSelector } from '@/redux/hooks';
import { useLogoutMutation } from '@/services/api/modules/auth';
import { useGetHealthQuery } from '@/services/api/modules/health';
import { config } from '@/utils/config';
import { canSeeServerStatus, serverStatus } from '@/utils/health';
import { canReviewRules } from '@/utils/rules';
import { colors, spacing } from '@/utils/theme';

export function ProfileScreen() {
  const navigation = useNavigation();
  const user = useAppSelector(selectUser);
  const language = useAppSelector(s => s.app.language);
  const [logout, { isLoading }] = useLogoutMutation();
  const isAdmin = canSeeServerStatus(user?.role);
  const health = useGetHealthQuery(undefined, { skip: !isAdmin });
  const status = serverStatus(health);

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You can sign in again with your mobile number.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => logout() },
    ]);

  const info = (title: string) => Alert.alert(title, 'This page will be available soon.');

  return (
    <Screen inTabs safeTop>
      <FadeInView style={styles.head}>
        <Avatar name={user?.name ?? ''} size={72} />
        <View style={styles.flex}>
          <AppText variant="h2">{user?.name}</AppText>
          <AppText variant="small" color={colors.textMuted}>
            +{user?.phone?.replace(/^91/, '91 ')}
          </AppText>
          <Badge label={user?.plan === 'plus' ? 'Plus member' : 'Free plan'} tone={user?.plan === 'plus' ? 'accent' : 'neutral'} />
        </View>
      </FadeInView>

      {user?.plan !== 'plus' && (
        <FadeInView index={1}>
          <Card onPress={() => navigation.navigate(ROUTES.PRICING)} tint={colors.primary}>
            <View style={styles.plusRow}>
              <Crown size={24} color={colors.gold} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong" color={colors.textOnDark}>
                  Upgrade to Plus
                </AppText>
                <AppText variant="small" color={colors.textOnDarkMuted}>
                  All modules · from ₹199/month
                </AppText>
              </View>
            </View>
          </Card>
        </FadeInView>
      )}

      <FadeInView index={2}>
        <Card>
          <ListItem icon={Pencil} title="Edit profile" subtitle="Name, email, language" onPress={() => navigation.navigate(ROUTES.EDIT_PROFILE)} />
          <Divider inset={50} />
          <ListItem icon={Sparkles} title="Birth profiles" subtitle="Self and family kundalis" onPress={() => navigation.navigate(ROUTES.KUNDALI_FORM)} />
          <Divider inset={50} />
          <ListItem icon={Globe} title="Report language" right={language === 'hi' ? 'हिन्दी' : 'English'} onPress={() => navigation.navigate(ROUTES.EDIT_PROFILE)} />
          <Divider inset={50} />
          <ListItem icon={Bell} title="Notifications" onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)} />
        </Card>
      </FadeInView>

      {canReviewRules(user?.role) && (
        <FadeInView index={3}>
          <Card>
            <ListItem
              icon={BookCheck}
              title="Rule library"
              subtitle="Review and test Vastu and astrology rules"
              onPress={() => navigation.navigate(ROUTES.RULES)}
            />
          </Card>
        </FadeInView>
      )}

      <FadeInView index={4}>
        <Card>
          <ListItem icon={ShieldCheck} title="Privacy & data" subtitle="Consent, delete my data" onPress={() => info('Privacy & data')} />
          <Divider inset={50} />
          <ListItem icon={HelpCircle} title="Help & support" onPress={() => info('Help & support')} />
          <Divider inset={50} />
          {isAdmin && (
            <>
              <ListItem
                icon={Activity}
                title="Server status"
                subtitle={config.useMocks ? 'Demo mode — using sample data' : 'Admin only · tap to check again'}
                right={<Badge label={status.label} tone={status.tone} />}
                onPress={health.refetch}
                showChevron={false}
              />
              <Divider inset={50} />
            </>
          )}
          <ListItem icon={LogOut} title={isLoading ? 'Logging out…' : 'Log out'} danger onPress={confirmLogout} showChevron={false} />
        </Card>
      </FadeInView>

      <AppText variant="caption" color={colors.textMuted} align="center">
        VastuJyoti v0.0.1
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  flex: { flex: 1, gap: spacing.xs },
  plusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
