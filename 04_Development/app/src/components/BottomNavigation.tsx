import { House, Refrigerator, ScanBarcode, Settings } from "lucide-react";

export type PrimarySection = "home" | "scan" | "fridge" | "settings";

interface BottomNavigationProps {
  activeSection: PrimarySection;
  onHome: () => void;
  onInventory: () => void;
  onScan: () => void;
  onSettings: () => void;
}

export function BottomNavigation({
  activeSection,
  onHome,
  onInventory,
  onScan,
  onSettings,
}: BottomNavigationProps) {
  return (
    <nav
      className="bottom-navigation"
      aria-label="Primary navigation"
    >
      <button
        type="button"
        aria-current={activeSection === "home" ? "page" : undefined}
        onClick={onHome}
      >
        <span className="nav-mark" aria-hidden="true"><House /></span>
        <span>Home</span>
      </button>
      <button
        type="button"
        aria-label="My Fridge"
        aria-current={activeSection === "fridge" ? "page" : undefined}
        onClick={onInventory}
      >
        <span className="nav-mark" aria-hidden="true"><Refrigerator /></span>
        <span>Fridge</span>
      </button>
      <button
        type="button"
        aria-current={activeSection === "scan" ? "page" : undefined}
        onClick={onScan}
      >
        <span className="nav-mark" aria-hidden="true"><ScanBarcode /></span>
        <span>Scan</span>
      </button>
      <button
        type="button"
        aria-current={activeSection === "settings" ? "page" : undefined}
        onClick={onSettings}
      >
        <span className="nav-mark" aria-hidden="true"><Settings /></span>
        <span>Settings</span>
      </button>
    </nav>
  );
}
