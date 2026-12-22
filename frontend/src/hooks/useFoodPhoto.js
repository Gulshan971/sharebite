import { useEffect, useState } from "react";
import { fetchImage } from "../services/apiClient";
export default function useFoodPhoto(path) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let active = true;
    let objectUrl = null;
    if (!path) { setUrl(null); return undefined; }
    fetchImage(path).then(value => { objectUrl = value; if (active) setUrl(value); else URL.revokeObjectURL(value); }).catch(() => { if (active) setUrl(null); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path]);
  return url;
}
