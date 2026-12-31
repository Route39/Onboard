import { LayoutDashboard, Users, Car, FolderOpen, UserPlus, UserCog, Briefcase, ClipboardCheck } from "lucide-react";
export const NAV_MAIN = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/drivers", label: "Drivers", icon: Users },
  { to: "/documents", label: "Documents", icon: FolderOpen },
  { to: "/onboard", label: "Onboard New", icon: UserPlus },
  { to: "/employees", label: "Employees", icon: Briefcase },
  { to: "/staff", label: "Staff", icon: UserCog },
  { to: "/vehicles", label: "Vehicles", icon: Car, child: "/vehicles/audits" },
  { to: "/vehicles/audits", label: "Vehicle Audit", icon: ClipboardCheck, inside: true },
];
export const NAV_BOTTOM = [];
