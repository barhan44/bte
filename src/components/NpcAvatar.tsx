interface NpcAvatarProps {
  kind: "barista" | "officer";
  size?: number;
  className?: string;
}

/** Hand-drawn 16-bit style portraits, built entirely from inline SVG pixels. */
export function NpcAvatar({ kind, size = 96, className }: NpcAvatarProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
      className={className}
      role="img"
      aria-label={kind === "barista" ? "Портрет баристы" : "Портрет офицера"}
    >
      {kind === "barista" ? <BaristaPortrait /> : <OfficerPortrait />}
    </svg>
  );
}

function BaristaPortrait() {
  return (
    <>
      <rect width="32" height="32" fill="#0a0a0a" />
      <rect x="1" y="1" width="30" height="30" fill="#174f55" />
      <rect x="2" y="2" width="28" height="8" fill="#1d6b70" />
      <rect x="4" y="3" width="10" height="2" fill="#3f9793" />
      <rect x="18" y="3" width="8" height="2" fill="#3f9793" />
      <rect x="2" y="10" width="28" height="18" fill="#d99b57" />
      <rect x="4" y="12" width="24" height="1" fill="#b9783d" />
      <rect x="4" y="16" width="24" height="1" fill="#b9783d" />
      <rect x="4" y="20" width="24" height="1" fill="#b9783d" />
      <rect x="5" y="5" width="5" height="4" fill="#0a0a0a" />
      <rect x="6" y="6" width="4" height="3" fill="#d7c39a" />
      <rect x="7" y="7" width="2" height="1" fill="#8a5a2b" />
      <rect x="22" y="5" width="5" height="4" fill="#0a0a0a" />
      <rect x="23" y="6" width="4" height="3" fill="#d7c39a" />
      <rect x="24" y="7" width="2" height="1" fill="#8a5a2b" />
      <rect x="2" y="28" width="28" height="4" fill="#0b3d42" />
      <rect x="3" y="28" width="26" height="1" fill="#4aa3a0" />

      {/* head and ears */}
      <rect x="9" y="8" width="14" height="16" fill="#4a2b16" />
      <rect x="10" y="10" width="12" height="13" fill="#f2b98b" />
      <rect x="8" y="13" width="2" height="5" fill="#e0a06f" />
      <rect x="22" y="13" width="2" height="5" fill="#e0a06f" />
      <rect x="10" y="10" width="3" height="3" fill="#5d351b" />
      <rect x="19" y="10" width="3" height="3" fill="#5d351b" />
      <rect x="10" y="20" width="3" height="3" fill="#5d351b" />
      <rect x="19" y="20" width="3" height="3" fill="#5d351b" />

      {/* cap */}
      <rect x="9" y="5" width="14" height="5" fill="#1d3b2a" />
      <rect x="8" y="9" width="16" height="2" fill="#0d2419" />
      <rect x="10" y="6" width="12" height="1" fill="#2e5b40" />
      <rect x="12" y="4" width="8" height="1" fill="#0d2419" />
      <rect x="14" y="3" width="4" height="1" fill="#1d3b2a" />
      <rect x="15" y="8" width="2" height="1" fill="#f0c000" />

      {/* eyes, nose, moustache, smile */}
      <rect x="12" y="13" width="2" height="2" fill="#1a1008" />
      <rect x="18" y="13" width="2" height="2" fill="#1a1008" />
      <rect x="12" y="12" width="3" height="1" fill="#5d351b" />
      <rect x="18" y="12" width="3" height="1" fill="#5d351b" />
      <rect x="15" y="15" width="2" height="3" fill="#d99665" />
      <rect x="11" y="18" width="10" height="2" fill="#4a2b16" />
      <rect x="10" y="17" width="2" height="2" fill="#4a2b16" />
      <rect x="20" y="17" width="2" height="2" fill="#4a2b16" />
      <rect x="13" y="20" width="6" height="1" fill="#9e4b3b" />
      <rect x="14" y="21" width="4" height="1" fill="#f7e8cf" />
      <rect x="9" y="22" width="3" height="3" fill="#5d351b" />
      <rect x="20" y="22" width="3" height="3" fill="#5d351b" />
      <rect x="14" y="23" width="4" height="3" fill="#e0a06f" />

      {/* apron and shirt */}
      <rect x="7" y="24" width="18" height="8" fill="#f7e8cf" />
      <rect x="4" y="25" width="4" height="7" fill="#e5d3b1" />
      <rect x="24" y="25" width="4" height="7" fill="#e5d3b1" />
      <rect x="10" y="24" width="12" height="8" fill="#2e5b40" />
      <rect x="11" y="25" width="2" height="7" fill="#1d3b2a" />
      <rect x="19" y="25" width="2" height="7" fill="#1d3b2a" />
      <rect x="13" y="25" width="6" height="2" fill="#f7e8cf" />
      <rect x="15" y="26" width="2" height="2" fill="#f0c000" />
      <rect x="14" y="28" width="4" height="2" fill="#174f55" />
      <rect x="15" y="28" width="2" height="1" fill="#f7e8cf" />
      <rect x="2" y="2" width="28" height="1" fill="#8ed7d7" />
      <rect x="2" y="2" width="1" height="28" fill="#8ed7d7" />
      <rect x="29" y="2" width="1" height="28" fill="#0d3c44" />
      <rect x="2" y="29" width="28" height="1" fill="#0d3c44" />
    </>
  );
}

function OfficerPortrait() {
  return (
    <>
      <rect width="32" height="32" fill="#0a0a0a" />
      <rect x="1" y="1" width="30" height="30" fill="#364a6b" />
      <rect x="2" y="2" width="28" height="9" fill="#4f678f" />
      <rect x="4" y="3" width="6" height="5" fill="#2a3d5f" />
      <rect x="22" y="3" width="6" height="5" fill="#2a3d5f" />
      <rect x="6" y="4" width="2" height="3" fill="#8196bb" />
      <rect x="24" y="4" width="2" height="3" fill="#8196bb" />
      <rect x="2" y="10" width="28" height="18" fill="#c4c9d2" />
      <rect x="4" y="12" width="24" height="1" fill="#9ea5b1" />
      <rect x="4" y="16" width="24" height="1" fill="#9ea5b1" />
      <rect x="4" y="20" width="24" height="1" fill="#9ea5b1" />
      <rect x="15" y="2" width="2" height="8" fill="#9ea5b1" />
      <rect x="2" y="28" width="28" height="4" fill="#27334f" />
      <rect x="3" y="28" width="26" height="1" fill="#637c9f" />

      {/* head */}
      <rect x="9" y="9" width="14" height="16" fill="#5b3a22" />
      <rect x="10" y="11" width="12" height="13" fill="#e7b98f" />
      <rect x="8" y="14" width="2" height="5" fill="#d59f74" />
      <rect x="22" y="14" width="2" height="5" fill="#d59f74" />
      <rect x="10" y="11" width="3" height="3" fill="#4f321d" />
      <rect x="19" y="11" width="3" height="3" fill="#4f321d" />
      <rect x="10" y="20" width="3" height="3" fill="#4f321d" />
      <rect x="19" y="20" width="3" height="3" fill="#4f321d" />

      {/* officer cap */}
      <rect x="9" y="4" width="14" height="6" fill="#141a2d" />
      <rect x="8" y="8" width="16" height="2" fill="#080b14" />
      <rect x="6" y="10" width="20" height="2" fill="#080b14" />
      <rect x="10" y="5" width="12" height="1" fill="#27334f" />
      <rect x="12" y="3" width="8" height="1" fill="#141a2d" />
      <rect x="14" y="1" width="4" height="2" fill="#080b14" />
      <rect x="14" y="6" width="4" height="2" fill="#f0c000" />
      <rect x="15" y="6" width="2" height="1" fill="#fffbc0" />

      {/* eyes and serious expression */}
      <rect x="12" y="14" width="2" height="2" fill="#16110b" />
      <rect x="18" y="14" width="2" height="2" fill="#16110b" />
      <rect x="12" y="13" width="3" height="1" fill="#4f321d" />
      <rect x="18" y="13" width="3" height="1" fill="#4f321d" />
      <rect x="15" y="16" width="2" height="3" fill="#d59f74" />
      <rect x="13" y="20" width="6" height="1" fill="#8b5a43" />
      <rect x="14" y="21" width="4" height="1" fill="#b86f61" />
      <rect x="14" y="23" width="4" height="3" fill="#d59f74" />

      {/* uniform */}
      <rect x="3" y="24" width="26" height="8" fill="#141a2d" />
      <rect x="4" y="24" width="5" height="8" fill="#1f2946" />
      <rect x="23" y="24" width="5" height="8" fill="#1f2946" />
      <rect x="7" y="24" width="4" height="2" fill="#f0c000" />
      <rect x="21" y="24" width="4" height="2" fill="#f0c000" />
      <rect x="9" y="25" width="14" height="1" fill="#f7e8cf" />
      <rect x="12" y="25" width="8" height="7" fill="#e7e9ed" />
      <rect x="14" y="25" width="4" height="3" fill="#8d1f2d" />
      <rect x="15" y="28" width="2" height="4" fill="#8d1f2d" />
      <rect x="17" y="27" width="6" height="2" fill="#27334f" />
      <rect x="13" y="27" width="2" height="2" fill="#c89000" />
      <rect x="24" y="27" width="2" height="2" fill="#c89000" />
      <rect x="2" y="2" width="28" height="1" fill="#8196bb" />
      <rect x="2" y="2" width="1" height="28" fill="#8196bb" />
      <rect x="29" y="2" width="1" height="28" fill="#1c2740" />
      <rect x="2" y="29" width="28" height="1" fill="#1c2740" />
    </>
  );
}
