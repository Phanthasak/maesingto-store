
import React from 'react';

export const THEME_COLOR = '#2a848a'; // Teal green from the images

// Interface for icon props to support className
interface IconProps {
  className?: string;
}

export const Icons = {
  Scan: ({ className }: IconProps) => <i className={`fas fa-barcode ${className || ''}`}></i>,
  Save: ({ className }: IconProps) => <i className={`fas fa-save ${className || ''}`}></i>,
  Trash: ({ className }: IconProps) => <i className={`fas fa-trash-alt ${className || ''}`}></i>,
  Edit: ({ className }: IconProps) => <i className={`fas fa-edit ${className || ''}`}></i>,
  Camera: ({ className }: IconProps) => <i className={`fas fa-camera ${className || ''}`}></i>,
  Keyboard: ({ className }: IconProps) => <i className={`fas fa-keyboard ${className || ''}`}></i>,
  Search: ({ className }: IconProps) => <i className={`fas fa-search ${className || ''}`}></i>,
  User: ({ className }: IconProps) => <i className={`fas fa-user-circle ${className || ''}`}></i>,
  Logout: ({ className }: IconProps) => <i className={`fas fa-sign-out-alt ${className || ''}`}></i>,
  Back: ({ className }: IconProps) => <i className={`fas fa-arrow-left ${className || ''}`}></i>,
  Store: ({ className }: IconProps) => <i className={`fas fa-store ${className || ''}`}></i>,
  Refresh: ({ className }: IconProps) => <i className={`fas fa-sync-alt ${className || ''}`}></i>,
  Chart: ({ className }: IconProps) => <i className={`fas fa-chart-line ${className || ''}`}></i>,
  Settings: ({ className }: IconProps) => <i className={`fas fa-cog ${className || ''}`}></i>,
  Inventory: ({ className }: IconProps) => <i className={`fas fa-boxes ${className || ''}`}></i>,
  Info: ({ className }: IconProps) => <i className={`fas fa-info-circle ${className || ''}`}></i>,
  Microphone: ({ className }: IconProps) => <i className={`fas fa-microphone ${className || ''}`}></i>,
  VoiceWave: ({ className }: IconProps) => <i className={`fas fa-wave-square ${className || ''}`}></i>,
  Mobile: ({ className }: IconProps) => <i className={`fas fa-mobile-alt ${className || ''}`}></i>,
  QR: ({ className }: IconProps) => <i className={`fas fa-qrcode ${className || ''}`}></i>,
  Menu: ({ className }: IconProps) => <i className={`fas fa-bars ${className || ''}`}></i>,
  Close: ({ className }: IconProps) => <i className={`fas fa-times ${className || ''}`}></i>,
};
