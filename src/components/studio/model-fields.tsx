import type { ModelInput, StudioModel } from "@/lib/studio/types";
export function ModelField({
  name,
  field,
  value,
  onChange,
  required = false,
}: {
  name: string;
  field: ModelInput;
  value: unknown;
  onChange: (value: unknown) => void;
  required?: boolean;
}) {
  const label = field.title || name.replaceAll("_", " ");
  const id = `field-${name}`;
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required ? " *" : ""}
      </label>
      {field.enum ? (
        <select
          id={id}
          className="form-input"
          value={value === undefined ? "" : String(value)}
          onChange={(e) => onChange(field.enum?.find((v) => String(v) === e.target.value))}
        >
          <option value="" disabled>
            Select {label.toLowerCase()}
          </option>
          {field.enum.map((v) => (
            <option value={String(v)} key={String(v)}>
              {String(v)}
            </option>
          ))}
        </select>
      ) : field.type === "boolean" ? (
        <label className="flex items-center gap-3 text-xs text-muted-foreground">
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          {label}
        </label>
      ) : ["integer", "int", "number"].includes(field.type || "") ? (
        <input
          id={id}
          type="number"
          className="form-input"
          min={field.minimum ?? field.minValue}
          max={field.maximum ?? field.maxValue}
          step={field.type === "number" ? "any" : 1}
          value={typeof value === "number" ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        />
      ) : field.type === "array" || field.type === "object" ? (
        <textarea
          id={id}
          className="form-input"
          placeholder={field.type === "array" ? "One value per line" : "JSON object"}
          value={
            Array.isArray(value)
              ? value.map((v) => (typeof v === "string" ? v : JSON.stringify(v))).join("\n")
              : value
                ? JSON.stringify(value)
                : ""
          }
          onChange={(e) => {
            if (field.type === "array") onChange(e.target.value.split("\n").filter(Boolean));
            else {
              try {
                onChange(JSON.parse(e.target.value));
              } catch {
                onChange(e.target.value);
              }
            }
          }}
        />
      ) : (
        <input
          id={id}
          className="form-input"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
export function ExtraFields({
  model,
  inputs,
  setInput,
  advanced = false,
}: {
  model: StudioModel;
  inputs: Record<string, unknown>;
  setInput: (key: string, value: unknown) => void;
  advanced?: boolean;
}) {
  const visible = Object.entries(model.inputs).filter(
    ([key]) =>
      key !== "prompt" &&
      (advanced ||
        model.required.includes(key) ||
        [
          "aspect_ratio",
          "duration",
          "resolution",
          "width",
          "height",
          "num_images",
          "quality",
          "image_url",
          "images_list",
          "video_url",
          "audio_url",
        ].includes(key)),
  );
  return (
    <>
      {visible.map(([key, field]) => (
        <ModelField
          key={key}
          name={key}
          field={field}
          value={inputs[key]}
          onChange={(v) => setInput(key, v)}
          required={model.required.includes(key)}
        />
      ))}
    </>
  );
}
