export interface PermissionGroup {
    group: string;
    items: { name: string; label: string }[];
}

/** Grouped permission checkboxes shared by the role editor and the per-user extras. */
export default function PermissionGroups({
    groups,
    value,
    onChange,
    disabled,
}: {
    groups: PermissionGroup[];
    value: string[];
    onChange: (v: string[]) => void;
    disabled?: boolean;
}) {
    const toggle = (name: string, on: boolean) => onChange(on ? [...value, name] : value.filter((n) => n !== name));

    return (
        <div className="grid gap-4">
            {groups.map((g) => (
                <fieldset key={g.group} className="grid gap-1" disabled={disabled}>
                    <legend className="text-muted-foreground mb-1 text-xs font-semibold">{g.group}</legend>
                    {g.items.map((p) => (
                        <label key={p.name} className="flex min-h-10 items-start gap-2.5 py-1.5 text-sm">
                            <input
                                type="checkbox"
                                checked={value.includes(p.name)}
                                onChange={(e) => toggle(p.name, e.target.checked)}
                                className="accent-plum-700 mt-0.5 size-5 shrink-0"
                            />
                            <span>{p.label}</span>
                        </label>
                    ))}
                </fieldset>
            ))}
        </div>
    );
}
