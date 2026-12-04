import { LayoutDashboard, Users, Car, FolderOpen, UserPlus, UserCog, Briefcase } from "lucide-react";
export const NAV_MAIN = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/drivers", label: "Drivers", icon: Users },
  { to: "/vehicles", label: "Vehicles", icon: Car },
  { to: "/documents", label: "Documents", icon: FolderOpen },
  { to: "/onboard", label: "Onboard New", icon: UserPlus },
  { to: "/employees", label: "Employees", icon: Briefcase },
  { to: "/staff", label: "Staff", icon: UserCog },
];
export const NAV_BOTTOM = [];
