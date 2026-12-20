import type { ComponentType } from "react";

import { FmBtn, FmEmpty, FmPageLoader, Icon, type IconProps } from "../fm";

// Shared screen states (plan: every screen covers loading, empty, error).
export function LoadingState() {
  return <FmPageLoader />;
}

export const EmptyState = FmEmpty;

type ErrorStateProps = {
  title: string;
  body: string;
  // No alert glyph exists in the 16 web icons; callers may pass another.
  icon?: ComponentType<IconProps>;
} & (
  | { onRetry?: undefined; retryLabel?: undefined }
  | { onRetry: () => void; retryLabel: string }
);

// No default strings: callers pass the translated copy.
export function ErrorState({
  title,
  body,
  icon = Icon.Bolt,
  onRetry,
  retryLabel,
}: ErrorStateProps) {
  return (
    <FmEmpty
      icon={icon}
      title={title}
      body={body}
      action={
        onRetry ? (
          <FmBtn size="sm" variant="ghost" onPress={onRetry}>
            {retryLabel}
          </FmBtn>
        ) : undefined
      }
    />
  );
}
