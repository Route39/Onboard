"use client";
import { useVehicles } from "@/hooks/useVehicles";
import Select from "@/components/ui/Select";

export default function VehicleSelect({ city, value, onChange }) {
  const { vehicles, loading, error } = useVehicles({ city, available: true, requireCity: true });

  const placeholder = !city ? "Select a city first"
    : loading ? "Loading vehicles..."
    : error ? "Could not load vehicles"
    : vehicles.length ? "No vehicle (assign later)"
    : "No free vehicles in this city";

  const options = vehicles.length
    ? [{ value: "", label: "No vehicle (assign later)" }, ...vehicles.map((v) => ({ value: v.reg_no, label: v.reg_no, hint: "Free" }))]
    : [];

  return <Select id="vehicle" value={value} onChange={onChange} options={options} placeholder={placeholder}
    disabled={!city || loading || !vehicles.length} />;
}
