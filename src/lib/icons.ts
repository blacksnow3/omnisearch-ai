import * as Icons from "lucide-react";
import { LucideProps } from "lucide-react";
import React from "react";

type IconComponent = React.ForwardRefExoticComponent<
  Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
>;

const iconsMap = Icons as unknown as Record<string, IconComponent>;

export const getIcon = (iconName: string, className?: string) => {
  const IconComponent = iconsMap[iconName];
  if (!IconComponent) return null;
  return React.createElement(IconComponent, { className: className || "w-5 h-5" });
};
