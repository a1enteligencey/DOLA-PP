import { useEffect, useState } from "react";
import { AudioLines } from "lucide-react";
import type { Asset } from "@/lib/studio/types";
export function AssetPreview({ asset, controls = false }: { asset: Asset; controls?: boolean }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(asset.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [asset]);
  if (!url) return null;
  if (asset.type.startsWith("image/")) return <img src={url} alt={asset.name} />;
  if (asset.type.startsWith("video/"))
    return <video src={url} controls={controls} preload="metadata" />;
  return controls ? <audio src={url} controls /> : <AudioLines className="text-muted-foreground" />;
}
export function downloadAsset(asset: Asset) {
  const u = URL.createObjectURL(asset.blob);
  const a = document.createElement("a");
  a.href = u;
  a.download = asset.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
