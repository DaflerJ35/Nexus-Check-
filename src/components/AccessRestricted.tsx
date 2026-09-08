import React from 'react';
import { ScreenKey } from '../types';
import { ActiveRole } from '../context/ThemeContext';
import { ROLE_DEFINITIONS, getRequiredRoleForScreen } from '../utils/rbac';

interface AccessRestrictedProps {
  currentScreen: ScreenKey;
  activeRole: ActiveRole;
  onNavigate: (screen: ScreenKey) => void;
  onSwitchRole?: (role: ActiveRole) => void;
}

export const AccessRestricted: React.FC<AccessRestrictedProps> = ({
  currentScreen,
  activeRole,
  onNavigate,
  onSwitchRole,
}) => {
  const roleConfig = ROLE_DEFINITIONS[activeRole];
  const requiredRole = getRequiredRoleForScreen(currentScreen);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-space-md">
      <div className="max-w-lg w-full bg-surface-container-lowest border border-surface-container rounded-2xl p-space-xl shadow-lg text-center space-y-space-md animate-fadeIn">
        <div className="w-14 h-14 rounded-2xl bg-error-container/40 text-error flex items-center justify-center mx-auto border border-error/20">
          <span className="material-symbols-outlined text-[32px]">lock</span>
        </div>

        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-surface-container-high text-on-surface-variant inline-block mb-2">
            Access Restricted
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface tracking-tight">
            Role Permission Required
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">
            This module is reserved for <strong className="text-on-surface font-semibold">{requiredRole}</strong>.
            Your current active role is <strong className="text-secondary font-semibold">{activeRole}</strong> ({roleConfig.badge}).
          </p>
        </div>

        <div className="bg-surface-container-low p-space-md rounded-xl text-left text-xs space-y-1.5 border border-surface-container">
          <div className="flex justify-between font-semibold text-on-surface">
            <span>Current Role:</span>
            <span>{activeRole}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Primary Workspace:</span>
            <span className="font-mono">{roleConfig.defaultScreen}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Accessible Modules:</span>
            <span>{roleConfig.allowedScreens.length} Modules</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-space-sm pt-space-xs">
          <button
            type="button"
            onClick={() => onNavigate(roleConfig.defaultScreen)}
            className="w-full sm:w-auto h-10 px-space-lg bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer shadow-xs"
          >
            Go to {roleConfig.title.split(' ')[0]} Home
          </button>
          {onSwitchRole && (
            <button
              type="button"
              onClick={() => onSwitchRole('Owner / Admin')}
              className="w-full sm:w-auto h-10 px-space-md bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer border border-surface-container"
            >
              Simulate Owner / Admin
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
