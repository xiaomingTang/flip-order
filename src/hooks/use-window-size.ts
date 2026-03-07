import { useLayoutEffect, useState } from "react";

function getSize() {
  const isClient = typeof window === "object";
  if (!isClient) {
    return null;
  }
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState(getSize);

  useLayoutEffect(() => {
    function handleResize() {
      const size = getSize();
      setWindowSize(size);
    }

    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  return windowSize;
}
