import React from "react";
import { Text } from "./Text";
import { TextProps } from "./Text";

// Heading component variants using our typography system
export function Heading1(props: Omit<TextProps, "variant">) {
  return <Text variant="h1" {...props} />;
}

export function Heading2(props: Omit<TextProps, "variant">) {
  return <Text variant="h2" {...props} />;
}

export function Heading3(props: Omit<TextProps, "variant">) {
  return <Text variant="h3" {...props} />;
}

export function Heading4(props: Omit<TextProps, "variant">) {
  return <Text variant="h4" {...props} />;
}

export function Heading5(props: Omit<TextProps, "variant">) {
  return <Text variant="h5" {...props} />;
}

export function Heading6(props: Omit<TextProps, "variant">) {
  return <Text variant="h6" {...props} />;
}

// Convenience components for common use cases
export function PageTitle(props: Omit<TextProps, "variant">) {
  return <Text variant="h1" color="primary" {...props} />;
}

export function SectionTitle(props: Omit<TextProps, "variant">) {
  return <Text variant="h4" color="primary" {...props} />;
}

export function CardTitle(props: Omit<TextProps, "variant">) {
  return <Text variant="h4" color="primary" {...props} />;
}

export function CurrencyLarge(props: Omit<TextProps, "variant">) {
  return <Text variant="currency" color="primary" {...props} />;
}

export function CurrencyText(props: Omit<TextProps, "variant">) {
  return <Text variant="currency" color="primary" {...props} />;
}

export function BodyText(props: Omit<TextProps, "variant">) {
  return <Text variant="body" {...props} />;
}

export function CaptionText(props: Omit<TextProps, "variant">) {
  return <Text variant="caption" {...props} />;
}

export function MonoText(props: Omit<TextProps, "variant">) {
  return <Text variant="mono" {...props} />;
}
