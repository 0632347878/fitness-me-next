import { createContext } from "react";

// Foreground colour for icons placed inside FmBtn. On the web icons use
// `currentColor` and inherit the button text colour (fm.module.css:43-46);
// React Native has no such inheritance, so FmBtn provides it here.
export const FmColorContext = createContext<string | null>(null);
