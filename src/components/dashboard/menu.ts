import type { IconType } from "react-icons";
import {
  FiGrid,
  FiUser,
  FiList,
  FiPlusCircle,
  FiUsers,
  FiDroplet,
} from "react-icons/fi";
import type { Role } from "@/types";

export type MenuItem = { href: string; label: string; Icon: IconType };

const dashboard: MenuItem = {
  href: "/dashboard",
  label: "Dashboard",
  Icon: FiGrid,
};
const profile: MenuItem = {
  href: "/dashboard/profile",
  label: "Profile",
  Icon: FiUser,
};

export const MENU: Record<Role, MenuItem[]> = {
  donor: [
    dashboard,
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      Icon: FiList,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Donation Request",
      Icon: FiPlusCircle,
    },
    profile,
  ],
  volunteer: [
    dashboard,
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      Icon: FiDroplet,
    },
    profile,
  ],
  admin: [
    dashboard,
    { href: "/dashboard/all-users", label: "All Users", Icon: FiUsers },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      Icon: FiDroplet,
    },
    profile,
  ],
};
