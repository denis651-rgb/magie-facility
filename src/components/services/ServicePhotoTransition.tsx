import { ViewTransition, type ReactNode } from "react";
import type {} from "react/canary";
import "./service-photo-transition.css";

export const serviceDetailTransition = "service-detail";

export default function ServicePhotoTransition({ serviceId, enabled, children }: {
  serviceId: number;
  enabled: boolean;
  children: ReactNode;
}) {
  if (!enabled) return children;
  return (
    <ViewTransition
      name={`service-photo-${serviceId}`}
      default="none"
      share={{ default: "none", [serviceDetailTransition]: "service-photo-morph" }}
    >
      {children}
    </ViewTransition>
  );
}
