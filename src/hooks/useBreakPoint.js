import { useEffect, useState } from "react";

export function useBreakPoint() {
  const breakpoints = {
    0: "xs",
    425: "sm",
    768: "tb",
    960: "md",
    1280: "lg",
    1920: "xl",
  };

  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const getBreakpoint = (width) => {
    if (width < 425) return breakpoints[0];
    if (width < 768) return breakpoints[425];
    if (width < 960) return breakpoints[768];
    if (width < 1280) return breakpoints[960];
    if (width < 1920) return breakpoints[1280];
    return breakpoints[1920];
  };

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight - 110,
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    breakpoint: getBreakpoint(size.width),
    width: size.width,
    height: size.height, // ✅ now available
  };
}
