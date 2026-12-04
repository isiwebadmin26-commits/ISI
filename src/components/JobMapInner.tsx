import { useEffect, useMemo, useRef, useState } from "react";
import { Mail, MapPin, Minus, Phone, Plus, RotateCcw, X } from "lucide-react";
import {
  INDIA_MAP_CONFIG,
  INDIA_STATES,
  projectIndiaCoord,
} from "../data/india-map-data";

export interface Location {
  id: string;
  title: string;
  city: string;
  state: string;
  region: string;
  lat: number;
  lng: number;
  address: string[];
  phone?: string;
  email?: string;
}

interface JobMapProps {
  activeCity?: string | null;
  locations?: Location[];
}

const isComingSoonLocation = (loc: Location) =>
  loc.address.some((line) => line.includes("Coming Soon"));

const normalizeStateName = (name: string) =>
  name.toLowerCase().replace(/[^a-z]/g, "");

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

const JobMapInner = ({ activeCity, locations = [] }: JobMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedLocId, setSelectedLocId] = useState<string | null>(null);
  const [hoveredLocId, setHoveredLocId] = useState<string | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [showUpcoming, setShowUpcoming] = useState<boolean>(true);

  // Pan/zoom in SVG coordinate space
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const { viewWidth, viewHeight } = INDIA_MAP_CONFIG;

  const projectedLocations = useMemo(
    () =>
      locations.map((loc) => {
        const comingSoon = isComingSoonLocation(loc);
        const { x, y } = projectIndiaCoord(loc.lat, loc.lng);
        return { loc, comingSoon, x, y };
      }),
    [locations]
  );

  // Active states set for subtle tinting
  const activeStateSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of projectedLocations) {
      if (!item.comingSoon) {
        set.add(normalizeStateName(item.loc.state));
      }
    }
    return set;
  }, [projectedLocations]);

  // Sync with external activeCity filter (e.g. Careers page filter)
  useEffect(() => {
    if (!activeCity) {
      setSelectedLocId(null);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const found = projectedLocations.find(
      (item) => item.loc.city.toLowerCase() === activeCity.toLowerCase()
    );
    if (found) {
      setSelectedLocId(found.loc.id);
      const targetZoom = 1.9;
      setZoom(targetZoom);
      setPan({
        x: viewWidth / 2 - found.x,
        y: viewHeight / 2 - found.y,
      });
    }
  }, [activeCity, projectedLocations, viewWidth, viewHeight]);

  const activeCount = useMemo(
    () => projectedLocations.filter((p) => !p.comingSoon).length,
    [projectedLocations]
  );
  const upcomingCount = useMemo(
    () => projectedLocations.filter((p) => p.comingSoon).length,
    [projectedLocations]
  );

  const selectedItem = useMemo(
    () => projectedLocations.find((p) => p.loc.id === selectedLocId) || null,
    [projectedLocations, selectedLocId]
  );

  const hoveredItem = useMemo(
    () => projectedLocations.find((p) => p.loc.id === hoveredLocId) || null,
    [projectedLocations, hoveredLocId]
  );

  // Order pins so Upcoming render underneath Active Hubs, and selected/hovered render on top
  const orderedPins = useMemo(() => {
    const visible = showUpcoming
      ? projectedLocations
      : projectedLocations.filter((p) => !p.comingSoon);

    return [...visible].sort((a, b) => {
      const aPriority =
        a.loc.id === selectedLocId
          ? 3
          : a.loc.id === hoveredLocId
            ? 2
            : a.comingSoon
              ? 0
              : 1;
      const bPriority =
        b.loc.id === selectedLocId
          ? 3
          : b.loc.id === hoveredLocId
            ? 2
            : b.comingSoon
              ? 0
              : 1;
      return aPriority - bPriority;
    });
  }, [projectedLocations, showUpcoming, selectedLocId, hoveredLocId]);

  // Compute zoomed viewBox centered around (viewWidth/2 - pan.x, viewHeight/2 - pan.y)
  const vbW = viewWidth / zoom;
  const vbH = viewHeight / zoom;
  const maxPanX = viewWidth * 0.45;
  const maxPanY = viewHeight * 0.45;
  const clampedPanX = clamp(pan.x, -maxPanX, maxPanX);
  const clampedPanY = clamp(pan.y, -maxPanY, maxPanY);
  const vbX = viewWidth / 2 - clampedPanX - vbW / 2;
  const vbY = viewHeight / 2 - clampedPanY - vbH / 2;

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedLocId(null);
  };

  const handleZoomIn = () => setZoom((z) => clamp(Number((z * 1.35).toFixed(2)), 1, 4));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = clamp(Number((z / 1.35).toFixed(2)), 1, 4);
      if (next <= 1.05) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: clampedPanX,
      panY: clampedPanY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scaleFactor = vbH / Math.max(1, rect.height);
    const dx = (e.clientX - dragStartRef.current.x) * scaleFactor;
    const dy = (e.clientY - dragStartRef.current.y) * scaleFactor;
    setPan({
      x: clamp(dragStartRef.current.panX + dx, -maxPanX, maxPanX),
      y: clamp(dragStartRef.current.panY + dy, -maxPanY, maxPanY),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleSelectPin = (loc: Location, x: number, y: number) => {
    setSelectedLocId(loc.id);
    if (zoom < 1.35) {
      setZoom(1.45);
      setPan({
        x: clamp(viewWidth / 2 - x, -maxPanX, maxPanX),
        y: clamp(viewHeight / 2 - y, -maxPanY, maxPanY),
      });
    }
  };

  const invScale = 1 / Math.pow(zoom, 0.65);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative z-0 overflow-hidden select-none bg-gradient-to-br from-slate-50 via-blue-50/35 to-slate-100"
    >
      {/* Subtle architectural dot backdrop (India map sits cleanly centered on top) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Top-Right Zoom & Reset Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl p-1.5 shadow-lg">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom in"
          aria-label="Zoom in India map"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-blue-50 hover:text-[#003B95] transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 1}
          title="Zoom out"
          aria-label="Zoom out India map"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-blue-50 hover:text-[#003B95] disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
        {(zoom > 1 || selectedLocId) && (
          <button
            type="button"
            onClick={handleReset}
            title="Reset to full India view"
            aria-label="Reset India map view"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-blue-50 hover:text-[#003B95] border-t border-slate-100 pt-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Hovered State Pill (top-center) */}
      {hoveredState && !hoveredItem && (
        <div className="hidden sm:flex absolute top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm text-xs font-semibold text-slate-700">
          <span className="w-2 h-2 rounded-full bg-[#003B95]" />
          {hoveredState}
        </div>
      )}

      {/* India-Only Vector Outline SVG */}
      <svg
        viewBox={`${vbX.toFixed(2)} ${vbY.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`}
        preserveAspectRatio="xMidYMid meet"
        className={`w-full h-full relative z-10 transition-all duration-300 ${
          zoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        role="img"
        aria-label="Interactive Pan-India Security Operations Network Map"
      >
        <defs>
          <filter id="india-shadow" x="-8%" y="-8%" width="116%" height="116%">
            <feDropShadow
              dx="0"
              dy="6"
              stdDeviation="8"
              floodColor="#0f172a"
              floodOpacity="0.08"
            />
          </filter>
        </defs>

        {/* Indian States & Union Territories Outlines */}
        <g filter="url(#india-shadow)">
          {INDIA_STATES.map((state) => {
            const hasActiveHub = activeStateSet.has(normalizeStateName(state.name));
            const isHovered = hoveredState === state.name;
            return (
              <path
                key={state.id + "-" + state.name}
                d={state.d}
                fill={
                  isHovered
                    ? "#dbeafe"
                    : hasActiveHub
                      ? "#eff6ff"
                      : "#ffffff"
                }
                stroke={isHovered ? "#1d4ed8" : "#94a3b8"}
                strokeWidth={(isHovered ? 1.5 : 0.95) * invScale}
                strokeLinejoin="round"
                className="transition-colors duration-150"
                onMouseEnter={() => setHoveredState(state.name)}
                onMouseLeave={() => setHoveredState(null)}
              />
            );
          })}
        </g>

        {/* City Hub Pins */}
        <g>
          {orderedPins.map(({ loc, comingSoon, x, y }) => {
            const isSelected = selectedLocId === loc.id;
            const isHovered = hoveredLocId === loc.id;
            const isHQ = loc.id === "1";

            const baseRadius = comingSoon ? 4.4 : isHQ ? 7.5 : 6.2;
            const r = (isSelected || isHovered ? baseRadius * 1.35 : baseRadius) * invScale;

            return (
              <g
                key={loc.id}
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectPin(loc, x, y);
                }}
                onMouseEnter={() => setHoveredLocId(loc.id)}
                onMouseLeave={() => setHoveredLocId(null)}
              >
                {/* Invisible touch hit-target */}
                <circle r={Math.max(12 * invScale, r * 1.9)} fill="transparent" />

                {/* Pulse ring for HQ or selected pin */}
                {(isHQ || isSelected) && (
                  <circle
                    r={r * 2.1}
                    fill={comingSoon ? "#f59e0b" : "#003B95"}
                    fillOpacity={isSelected ? 0.25 : 0.16}
                    className="animate-pulse"
                  />
                )}

                {/* Marker dot */}
                <circle
                  r={r}
                  fill={
                    comingSoon
                      ? isSelected || isHovered
                        ? "#d97706"
                        : "#64748b"
                      : isSelected || isHovered
                        ? "#1d4ed8"
                        : "#003B95"
                  }
                  fillOpacity={comingSoon && !isSelected && !isHovered ? 0.72 : 1}
                  stroke="#ffffff"
                  strokeWidth={(isSelected || isHovered ? 2.4 : 1.7) * invScale}
                />

                {/* Inner white core dot for active hubs */}
                {!comingSoon && (
                  <circle r={r * 0.34} fill="#ffffff" pointerEvents="none" />
                )}

                {/* Compact SVG tooltip label on hover */}
                {isHovered && !isSelected && (
                  <g transform={`translate(0, ${-(r + 12 * invScale)})`} pointerEvents="none">
                    <rect
                      x={-68 * invScale}
                      y={-22 * invScale}
                      width={136 * invScale}
                      height={20 * invScale}
                      rx={6 * invScale}
                      fill="#0f172a"
                      fillOpacity="0.92"
                    />
                    <text
                      textAnchor="middle"
                      y={-9 * invScale}
                      fill="#ffffff"
                      fontSize={10.5 * invScale}
                      fontWeight="600"
                    >
                      {loc.city}
                      {comingSoon ? " (Soon)" : ""}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-Left Compact Legend & Filter Toggle */}
      <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-md text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
          <span className="w-3 h-3 rounded-full bg-[#003B95] ring-2 ring-blue-200 inline-block" />
          <span>Active Hubs ({activeCount})</span>
        </div>
        {upcomingCount > 0 && (
          <button
            type="button"
            onClick={() => setShowUpcoming((s) => !s)}
            className={`flex items-center gap-1.5 font-medium transition-opacity ${
              showUpcoming ? "text-slate-600" : "text-slate-400 line-through opacity-75"
            }`}
            title="Toggle upcoming expansion centers"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500/80 inline-block" />
            <span>Upcoming ({upcomingCount})</span>
          </button>
        )}
      </div>

      {/* Bottom-Right Selected Location Detail Card */}
      {selectedItem && (
        <div className="absolute bottom-4 right-4 z-30 w-[calc(100%-2rem)] sm:w-80 bg-white/98 backdrop-blur-md border border-slate-200 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#003B95] flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-sm text-slate-900 truncate">
                  {selectedItem.loc.title}
                </h4>
                <p className="text-[11px] uppercase font-semibold tracking-wider text-[#003B95]">
                  {selectedItem.loc.city}, {selectedItem.loc.state}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedLocId(null)}
              aria-label="Close location details"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedItem.comingSoon ? (
            <div className="mt-2 space-y-2">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 rounded-full px-2.5 py-0.5">
                Coming Soon
              </span>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                This regional center is part of our upcoming Pan-India expansion.
              </p>
            </div>
          ) : (
            <div className="mt-2.5 space-y-2">
              <div className="text-xs text-slate-600 leading-relaxed">
                {selectedItem.loc.address.map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
              {(selectedItem.loc.phone || selectedItem.loc.email) && (
                <div className="border-t border-slate-100 pt-2 space-y-1.5">
                  {selectedItem.loc.phone && (
                    <a
                      href={`tel:${selectedItem.loc.phone.replace(/[^\d+]/g, "")}`}
                      className="flex items-center gap-1.5 text-xs font-medium text-slate-800 hover:text-[#003B95] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#003B95] flex-shrink-0" />
                      <span>{selectedItem.loc.phone}</span>
                    </a>
                  )}
                  {selectedItem.loc.email && (
                    <a
                      href={`mailto:${selectedItem.loc.email}`}
                      className="flex items-center gap-1.5 text-xs font-medium text-slate-800 hover:text-[#003B95] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#003B95] flex-shrink-0" />
                      <span>{selectedItem.loc.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobMapInner;
