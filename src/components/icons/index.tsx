import UserGroupIconData from '@hugeicons/core-free-icons/UserGroupIcon';
import { forwardRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import type { IconSvgElement, HugeiconsProps } from '@hugeicons/react';
import Add01IconData from '@hugeicons/core-free-icons/Add01Icon';
import Alert02IconData from '@hugeicons/core-free-icons/Alert02Icon';
import AlertCircleIconData from '@hugeicons/core-free-icons/AlertCircleIcon';
import Analytics01IconData from '@hugeicons/core-free-icons/Analytics01Icon';
import ArrowDown01IconData from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowUp01IconData from '@hugeicons/core-free-icons/ArrowUp01Icon';
import BookOpen01IconData from '@hugeicons/core-free-icons/BookOpen01Icon';
import Calculator01IconData from '@hugeicons/core-free-icons/Calculator01Icon';
import Calendar03IconData from '@hugeicons/core-free-icons/Calendar03Icon';
import CalendarClockIconData from '@hugeicons/core-free-icons/CalendarClockIcon';
import Cancel01IconData from '@hugeicons/core-free-icons/Cancel01Icon';
import CheckmarkCircle01IconData from '@hugeicons/core-free-icons/CheckmarkCircle01Icon';
import ChevronDownIconData from '@hugeicons/core-free-icons/ChevronDownIcon';
import ChevronLeftIconData from '@hugeicons/core-free-icons/ChevronLeftIcon';
import ChevronRightIconData from '@hugeicons/core-free-icons/ChevronRightIcon';
import ChevronUpIconData from '@hugeicons/core-free-icons/ChevronUpIcon';
import Clock01IconData from '@hugeicons/core-free-icons/Clock01Icon';
import ComputerIconData from '@hugeicons/core-free-icons/ComputerIcon';
import Copy01IconData from '@hugeicons/core-free-icons/Copy01Icon';
import DashboardSquare01IconData from '@hugeicons/core-free-icons/DashboardSquare01Icon';
import Delete02IconData from '@hugeicons/core-free-icons/Delete02Icon';
import Download01IconData from '@hugeicons/core-free-icons/Download01Icon';
import ExternalLinkIconData from '@hugeicons/core-free-icons/ExternalLinkIcon';
import FlaskConicalIconData from '@hugeicons/core-free-icons/FlaskConicalIcon';
import FloppyDiskIconData from '@hugeicons/core-free-icons/FloppyDiskIcon';
import GithubIconData from '@hugeicons/core-free-icons/GithubIcon';
import GraduationCapIconData from '@hugeicons/core-free-icons/GraduationCapIcon';
import GripVerticalIconData from '@hugeicons/core-free-icons/GripVerticalIcon';
import HeartPulseIconData from '@hugeicons/core-free-icons/HeartPulseIcon';
import HistoryIconData from '@hugeicons/core-free-icons/HistoryIcon';
import Logout01IconData from '@hugeicons/core-free-icons/Logout01Icon';
import Menu01IconData from '@hugeicons/core-free-icons/Menu01Icon';
import MinusSignIconData from '@hugeicons/core-free-icons/MinusSignIcon';
import Moon02IconData from '@hugeicons/core-free-icons/Moon02Icon';
import MoreHorizontalIconData from '@hugeicons/core-free-icons/MoreHorizontalIcon';
import PencilEdit01IconData from '@hugeicons/core-free-icons/PencilEdit01Icon';
import PencilEdit02IconData from '@hugeicons/core-free-icons/PencilEdit02Icon';
import PowerIconData from '@hugeicons/core-free-icons/PowerIcon';
import RotateCcwIconData from '@hugeicons/core-free-icons/RotateCcwIcon';
import Search01IconData from '@hugeicons/core-free-icons/Search01Icon';
import SendIconData from '@hugeicons/core-free-icons/SendIcon';
import Settings02IconData from '@hugeicons/core-free-icons/Settings02Icon';
import Share01IconData from '@hugeicons/core-free-icons/Share01Icon';
import ShieldCheckIconData from '@hugeicons/core-free-icons/ShieldCheckIcon';
import StickyNote01IconData from '@hugeicons/core-free-icons/StickyNote01Icon';
import Sun01IconData from '@hugeicons/core-free-icons/Sun01Icon';
import Target02IconData from '@hugeicons/core-free-icons/Target02Icon';
import Tick01IconData from '@hugeicons/core-free-icons/Tick01Icon';
import TrendingDownIconData from '@hugeicons/core-free-icons/TrendingDownIcon';
import TrendingUpIconData from '@hugeicons/core-free-icons/TrendingUpIcon';

export interface IconProps extends Omit<HugeiconsProps, 'icon'> {
  className?: string;
  size?: number | string;
  strokeWidth?: number;
}

export function createIcon(svgIcon: IconSvgElement, displayName?: string) {
  const Component = forwardRef<SVGSVGElement, IconProps>(
    ({ className, size = 20, strokeWidth = 1.5, ...props }, ref) => {
      return (
        <HugeiconsIcon
          ref={ref}
          icon={svgIcon}
          size={size}
          strokeWidth={strokeWidth}
          className={className}
          {...props}
        />
      );
    }
  );
  if (displayName) Component.displayName = displayName;
  return Component;
}

// ──────────────── Navigation & Workspaces ────────────────
export const DashboardIcon = createIcon(DashboardSquare01IconData, 'DashboardIcon');
export const PenLineIcon = createIcon(PencilEdit02IconData, 'PenLineIcon');
export const CalendarIcon = createIcon(Calendar03IconData, 'CalendarIcon');
export const AnalyticsIcon = createIcon(Analytics01IconData, 'AnalyticsIcon');
export const HistoryIcon = createIcon(HistoryIconData, 'HistoryIcon');
export const CalculatorIcon = createIcon(Calculator01IconData, 'CalculatorIcon');
export const TimeWindowIcon = createIcon(CalendarClockIconData, 'TimeWindowIcon');
export const ShieldCheckIcon = createIcon(ShieldCheckIconData, 'ShieldCheckIcon');
export const AlertTriangleIcon = createIcon(Alert02IconData, 'AlertTriangleIcon');
export const AlertCircleIcon = createIcon(AlertCircleIconData, 'AlertCircleIcon');
export const CommunityIcon = createIcon(UserGroupIconData, 'CommunityIcon');
export const SemestersIcon = createIcon(GraduationCapIconData, 'SemestersIcon');
export const SettingsIcon = createIcon(Settings02IconData, 'SettingsIcon');

// ──────────────── Subjects & Analytics Metrics ────────────────
export const BookOpenIcon = createIcon(BookOpen01IconData, 'BookOpenIcon');
export const FlaskConicalIcon = createIcon(FlaskConicalIconData, 'FlaskConicalIcon');
export const GraduationCapIcon = createIcon(GraduationCapIconData, 'GraduationCapIcon');
export const TargetIcon = createIcon(Target02IconData, 'TargetIcon');
export const TrendingUpIcon = createIcon(TrendingUpIconData, 'TrendingUpIcon');
export const TrendingDownIcon = createIcon(TrendingDownIconData, 'TrendingDownIcon');

// ──────────────── Chevrons & Directional Controls ────────────────
export const ChevronRightIcon = createIcon(ChevronRightIconData, 'ChevronRightIcon');
export const ChevronLeftIcon = createIcon(ChevronLeftIconData, 'ChevronLeftIcon');
export const ChevronDownIcon = createIcon(ChevronDownIconData, 'ChevronDownIcon');
export const ChevronUpIcon = createIcon(ChevronUpIconData, 'ChevronUpIcon');
export const ArrowUpIcon = createIcon(ArrowUp01IconData, 'ArrowUpIcon');
export const ArrowDownIcon = createIcon(ArrowDown01IconData, 'ArrowDownIcon');
export const CheckCircleIcon = createIcon(CheckmarkCircle01IconData, 'CheckCircleIcon');

// ──────────────── Actions & Editing ────────────────
export const PlusIcon = createIcon(Add01IconData, 'PlusIcon');
export const MinusIcon = createIcon(MinusSignIconData, 'MinusIcon');
export const CheckIcon = createIcon(Tick01IconData, 'CheckIcon');
export const CloseIcon = createIcon(Cancel01IconData, 'CloseIcon');
export const TrashIcon = createIcon(Delete02IconData, 'TrashIcon');
export const SaveIcon = createIcon(FloppyDiskIconData, 'SaveIcon');
export const EditIcon = createIcon(PencilEdit01IconData, 'EditIcon');
export const RotateCcwIcon = createIcon(RotateCcwIconData, 'RotateCcwIcon');
export const CopyIcon = createIcon(Copy01IconData, 'CopyIcon');
export const ShareIcon = createIcon(Share01IconData, 'ShareIcon');
export const DownloadIcon = createIcon(Download01IconData, 'DownloadIcon');
export const LogoutIcon = createIcon(Logout01IconData, 'LogoutIcon');
export const ClockIcon = createIcon(Clock01IconData, 'ClockIcon');
export const StickyNoteIcon = createIcon(StickyNote01IconData, 'StickyNoteIcon');
export const SearchIcon = createIcon(Search01IconData, 'SearchIcon');
export const SendIcon = createIcon(SendIconData, 'SendIcon');
export const GripVerticalIcon = createIcon(GripVerticalIconData, 'GripVerticalIcon');
export const PowerIcon = createIcon(PowerIconData, 'PowerIcon');
export const ExternalLinkIcon = createIcon(ExternalLinkIconData, 'ExternalLinkIcon');
export const GithubIcon = createIcon(GithubIconData, 'GithubIcon');

// ──────────────── Appearance & Shell ────────────────
export const SunIcon = createIcon(Sun01IconData, 'SunIcon');
export const MoonIcon = createIcon(Moon02IconData, 'MoonIcon');
export const MonitorIcon = createIcon(ComputerIconData, 'MonitorIcon');
export const MenuIcon = createIcon(Menu01IconData, 'MenuIcon');
export const MoreHorizontalIcon = createIcon(MoreHorizontalIconData, 'MoreHorizontalIcon');
export const HeartPulseIcon = createIcon(HeartPulseIconData, 'HeartPulseIcon');

export { HugeiconsIcon };
export { Logo } from '@/components/logo';
export type { IconSvgElement, HugeiconsProps };
