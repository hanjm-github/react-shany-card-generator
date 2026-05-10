import { useEffect, useState } from "react";

/**
 * Converts a Blob source to an object URL while passing string URLs through unchanged.
 */
export function useObjectUrl(source: Blob | string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() =>
    typeof source === "string" ? source : null
  );

  useEffect(() => {
    if (source == null) {
      setUrl(null);
      return undefined;
    }

    if (typeof source === "string") {
      setUrl(source);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(source);
    setUrl(objectUrl);

    return () => {
      // Release temporary preview URLs when the source changes or unmounts.
      URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  return url;
}
