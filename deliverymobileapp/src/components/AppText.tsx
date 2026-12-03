import { Text, TextProps, StyleSheet } from 'react-native';
import { text as textTokens, colors } from '../theme';

interface AppTextProps extends TextProps {
  variant?: keyof typeof textTokens;
  color?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export function AppText({
  variant = 'body',
  color = colors.text,
  align = 'left',
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[textTokens[variant], { color, textAlign: align }, style]}
      {...props}
    />
  );
}
