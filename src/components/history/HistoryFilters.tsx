import { Dropdown } from "../common/Dropdown";

interface HistoryFiltersProps {
  sourceFilter: string;
  modeFilter: string;
  onSourceChange: (val: string) => void;
  onModeChange: (val: string) => void;
}

export function HistoryFilters({
  sourceFilter,
  modeFilter,
  onSourceChange,
  onModeChange,
}: HistoryFiltersProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
      <Dropdown
        label="File Format"
        value={sourceFilter}
        onChange={onSourceChange}
        options={[
          { value: "ALL", label: "All Formats" },
          { value: "TEXT", label: "Raw Text" },
          { value: "TXT", label: ".txt Files" },
          { value: "CSV", label: ".csv Files" },
        ]}
      />
      <Dropdown
        label="Redaction Mode"
        value={modeFilter}
        onChange={onModeChange}
        options={[
          { value: "ALL", label: "All Modes" },
          { value: "FULL", label: "Full Mask" },
          { value: "PARTIAL", label: "Partial Mask" },
          { value: "PSEUDONYMIZATION", label: "Consistent Pseudonymization" },
        ]}
      />
    </div>
  );
}
