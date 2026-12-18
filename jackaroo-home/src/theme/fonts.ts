export const FF = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
  cinzel: 'Cinzel_700Bold',
} as const;

export type FontWeight = keyof typeof FF;
