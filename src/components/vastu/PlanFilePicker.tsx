import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, FileCheck2, FolderOpen, Images, X } from 'lucide-react-native';
import { AppText, Button, Card, IconButton } from '@/components/common';
import type { PickSource } from '@/hooks/usePlanFilePicker';
import type { PlanFileType } from '@/services/api/modules/vastu/types';
import { formatBytes, PickedFile } from '@/utils/planFile';
import { colors, radius, spacing } from '@/utils/theme';

interface PlanFilePickerProps {
  fileType: PlanFileType;
  file: PickedFile | null;
  error: string | null;
  onChoose: (source: PickSource) => void;
  onClear: () => void;
  color: string;
  light: string;
}

const TITLES: Record<PlanFileType, string> = {
  dxf: 'Choose the DXF file',
  dwg: 'Choose the DWG file',
  pdf: 'Choose the PDF',
  image: 'Add a photo of the plan',
};

/** The chosen plan file, or buttons to choose one (Files; photos also from the library or camera). */
export function PlanFilePicker({ fileType, file, error, onChoose, onClear, color, light }: PlanFilePickerProps) {
  if (file) {
    return (
      <Card>
        <View style={styles.row}>
          <View style={[styles.icon, { backgroundColor: light }]}>
            <FileCheck2 size={22} color={color} />
          </View>
          <View style={styles.text}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {file.name}
            </AppText>
            {!!file.size && (
              <AppText variant="small" color={colors.textMuted}>
                {formatBytes(file.size)}
              </AppText>
            )}
          </View>
          <IconButton icon={X} onPress={onClear} accessibilityLabel="Remove file" />
        </View>
      </Card>
    );
  }
  return (
    <Card>
      <View style={styles.gap}>
        <AppText variant="bodyStrong">{TITLES[fileType]}</AppText>
        {fileType === 'image' ? (
          <View style={styles.gap}>
            <Button title="Take a photo" icon={Camera} color={color} onPress={() => onChoose('camera')} />
            <Button title="Choose from photos" icon={Images} variant="outline" onPress={() => onChoose('library')} />
            <Button title="Choose from Files" icon={FolderOpen} variant="ghost" onPress={() => onChoose('files')} />
          </View>
        ) : (
          <Button title="Choose from Files" icon={FolderOpen} color={color} onPress={() => onChoose('files')} />
        )}
        {error && (
          <AppText variant="small" color={colors.danger}>
            {error}
          </AppText>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: spacing.xxs },
  gap: { gap: spacing.sm },
});
