import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import { StopNode } from '../data/tgsrtcRoutes';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import {
  ResolvedAddress,
  matchGooglePlaceToStop,
  searchStops,
} from '../utils/addressResolver';
import {
  TELANGANA_BOUNDS,
  emitQuotaExceeded,
  isQuotaError,
  isWithinTelangana,
} from '../utils/googleMapsHelpers';

interface StopSelectProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  textValue: string;
  stops: StopNode[];
  onTextChange: (text: string) => void;
  onSelectStop: (stop: StopNode) => void;
  onSelectResolved?: (resolved: ResolvedAddress) => void;
  onSubmitEnter?: () => void;
  excludeId?: string;
  mapsEnabled?: boolean;
  matchedPlaceNote?: string | null;
  onUseCurrentLocation?: () => void;
  isLocating?: boolean;
}

const MAX_DROPDOWN_ITEMS = 80;

const TELANGANA_AUTOCOMPLETE_OPTIONS: Partial<google.maps.places.AutocompleteRequest> =
  {
    includedRegionCodes: ['in'],
    language: 'en',
    region: 'IN',
    locationBias: TELANGANA_BOUNDS,
  };

interface PlacesSectionProps {
  query: string;
  enabled: boolean;
  stops: StopNode[];
  excludeId?: string;
  activeOffset: number;
  activeIndex: number;
  visibleStopsCount: number;
  onLoadingChange: (loading: boolean) => void;
  onCountChange: (count: number) => void;
  onSelectResolved: (resolved: ResolvedAddress) => void;
  registerEnterHandler: (handler: ((idx: number) => boolean) | null) => void;
  registerResetHandler: (handler: (() => void) | null) => void;
}

const GooglePlacesSuggestions: React.FC<PlacesSectionProps> = ({
  query,
  enabled,
  stops,
  excludeId,
  activeOffset,
  activeIndex,
  visibleStopsCount,
  onLoadingChange,
  onCountChange,
  onSelectResolved,
  registerEnterHandler,
  registerResetHandler,
}) => {
  const [fetchingPlaceId, setFetchingPlaceId] = useState<string | null>(null);
  const [placeError, setPlaceError] = useState<string | null>(null);

  const { suggestions, isLoading, error, resetSession, placesLib } =
    useAutocompleteSuggestions(query, enabled, TELANGANA_AUTOCOMPLETE_OPTIONS);

  const filteredSuggestions = useMemo(() => {
    if (!suggestions.length) return [];
    const tgFirst = suggestions.filter((s) => {
      const text = s.placePrediction?.text?.text ?? '';
      return /telangana|hyderabad|secunderabad|warangal|nalgonda|khammam|karimnagar|nizamabad|adilabad|mahabubnagar|suryapet|siddipet|sangareddy|medak|nirmal|jagtial|mancherial|bhadradri|kothagudem|gadwal|wanaparthy|nagarkurnool|vikarabad|kamareddy|narayanpet|mulugu|bhupalpally|yadadri|jangaon|mahabubabad|peddapalli|sircilla|asifabad|ranga reddy|medchal/i.test(
        text
      );
    });
    return (tgFirst.length > 0 ? tgFirst : suggestions).slice(0, 6);
  }, [suggestions]);

  useEffect(() => {
    onLoadingChange(isLoading || Boolean(fetchingPlaceId));
  }, [isLoading, fetchingPlaceId, onLoadingChange]);

  useEffect(() => {
    onCountChange(enabled ? filteredSuggestions.length : 0);
  }, [enabled, filteredSuggestions.length, onCountChange]);

  const handleSelectGoogle = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      const pred = suggestion.placePrediction;
      if (!placesLib || !pred) return;

      setFetchingPlaceId(pred.placeId || pred.text.text);
      setPlaceError(null);

      try {
        const place = pred.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'id'],
        });

        const loc = place.location;
        if (!loc) {
          setPlaceError('Could not read coordinates for that location.');
          return;
        }

        const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
        const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);

        if (!isWithinTelangana(lat, lng)) {
          setPlaceError(
            'Please choose a village, mandal, or town inside Telangana.'
          );
          return;
        }

        const displayLabel =
          place.displayName ||
          pred.mainText?.text ||
          pred.text.text.split(',')[0].trim();

        const resolved = matchGooglePlaceToStop(
          {
            lat,
            lng,
            label: displayLabel,
            formattedAddress: place.formattedAddress || pred.text.text,
            placeId: place.id || pred.placeId,
          },
          stops
        );

        resetSession();
        if (resolved) {
          onSelectResolved(resolved);
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          emitQuotaExceeded();
        }
        setPlaceError(
          'Unable to load place details right now. Try selecting a stop from the list.'
        );
      } finally {
        setFetchingPlaceId(null);
      }
    },
    [placesLib, stops, resetSession, onSelectResolved]
  );

  useEffect(() => {
    registerEnterHandler((idx: number) => {
      const gIdx = idx - activeOffset;
      const gSug = filteredSuggestions[gIdx];
      if (gSug) {
        void handleSelectGoogle(gSug);
        return true;
      }
      return false;
    });
    return () => registerEnterHandler(null);
  }, [activeOffset, filteredSuggestions, handleSelectGoogle, registerEnterHandler]);

  useEffect(() => {
    registerResetHandler(resetSession);
    return () => registerResetHandler(null);
  }, [resetSession, registerResetHandler]);

  if (!enabled) return null;

  return (
    <div>
      <div className="px-3.5 py-1.5 bg-slate-50 border-y border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center justify-between">
        <span>Any Telangana village or address (Google Maps)</span>
        {isLoading && (
          <span className="text-[10px] font-normal normal-case text-teal-700">
            Searching...
          </span>
        )}
      </div>

      {placeError && (
        <div
          className="px-3.5 py-2 text-xs text-red-700 bg-red-50/70 border-b border-red-100"
          role="alert"
        >
          {placeError}
        </div>
      )}

      {filteredSuggestions.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {filteredSuggestions.map((sug, idx) => {
            const pred = sug.placePrediction;
            if (!pred) return null;
            const globalIdx = activeOffset + idx;
            const isHighlighted = globalIdx === activeIndex;
            const key = pred.placeId || pred.text.text;
            const isBusy = fetchingPlaceId === key;
            return (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={false}
                disabled={Boolean(fetchingPlaceId)}
                onClick={() => void handleSelectGoogle(sug)}
                className={`w-full px-3.5 py-2.5 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer disabled:opacity-60 ${
                  isHighlighted
                    ? 'bg-slate-100 text-slate-950'
                    : 'hover:bg-teal-50/40 text-slate-900'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Navigation
                    className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {pred.mainText?.text || pred.text.text}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {pred.secondaryText?.text || pred.text.text}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-teal-800 shrink-0 mt-0.5">
                  {isBusy ? 'Matching...' : 'Live transit'}
                </span>
              </button>
            );
          })}
        </div>
      ) : !isLoading && visibleStopsCount === 0 ? (
        <div className="px-4 py-3 text-xs text-slate-500">
          {error
            ? 'Google Maps place search is unavailable right now. Choose from the local stop list above.'
            : 'No village or address found yet — try adding your mandal or district name.'}
        </div>
      ) : null}
    </div>
  );
};

export const StopSelect: React.FC<StopSelectProps> = ({
  id,
  label,
  placeholder,
  value,
  textValue,
  stops,
  onTextChange,
  onSelectStop,
  onSelectResolved,
  onSubmitEnter,
  excludeId,
  mapsEnabled = false,
  matchedPlaceNote,
  onUseCurrentLocation,
  isLocating = false,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleCount, setGoogleCount] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const googleEnterRef = useRef<((idx: number) => boolean) | null>(null);
  const googleResetRef = useRef<(() => void) | null>(null);

  const registerEnterHandler = useCallback(
    (handler: ((idx: number) => boolean) | null) => {
      googleEnterRef.current = handler;
    },
    []
  );

  const registerResetHandler = useCallback((handler: (() => void) | null) => {
    googleResetRef.current = handler;
  }, []);

  const selectedStop = useMemo(
    () => (value ? stops.find((s) => s.id === value) ?? null : null),
    [stops, value]
  );

  const isShowingSelectedLabel = Boolean(
    selectedStop &&
      (textValue.trim().toLowerCase() === selectedStop.name.toLowerCase() ||
        (matchedPlaceNote &&
          textValue.trim().toLowerCase() ===
            matchedPlaceNote.trim().toLowerCase()))
  );

  const effectiveFilterQuery = useMemo(() => {
    if (isShowingSelectedLabel) return '';
    return textValue;
  }, [isShowingSelectedLabel, textValue]);

  const { visibleStops, totalMatches } = useMemo(() => {
    const matched = searchStops(effectiveFilterQuery, stops, excludeId);
    return {
      visibleStops: matched.slice(0, MAX_DROPDOWN_ITEMS),
      totalMatches: matched.length,
    };
  }, [effectiveFilterQuery, stops, excludeId]);

  const shouldQueryGoogle =
    mapsEnabled &&
    open &&
    !isShowingSelectedLabel &&
    textValue.trim().length >= 2;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocal = useCallback(
    (stop: StopNode) => {
      googleResetRef.current?.();
      onSelectStop(stop);
      setOpen(false);
      setActiveIndex(-1);
    },
    [onSelectStop]
  );

  const handleSelectFromGoogle = useCallback(
    (resolved: ResolvedAddress) => {
      setOpen(false);
      setActiveIndex(-1);
      if (onSelectResolved) {
        onSelectResolved(resolved);
      } else {
        onSelectStop(resolved.stop);
      }
    },
    [onSelectResolved, onSelectStop]
  );

  const totalSelectable =
    visibleStops.length + (shouldQueryGoogle ? googleCount : 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((prev) =>
        totalSelectable === 0 ? -1 : Math.min(prev + 1, totalSelectable - 1)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && activeIndex >= 0) {
        if (activeIndex < visibleStops.length) {
          handleSelectLocal(visibleStops[activeIndex]);
        } else if (googleEnterRef.current?.(activeIndex)) {
          return;
        }
      } else {
        setOpen(false);
        onSubmitEnter?.();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-600 truncate"
        >
          {label}
        </label>
        {onUseCurrentLocation && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onUseCurrentLocation();
            }}
            disabled={isLocating}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 hover:text-teal-950 disabled:text-slate-400 cursor-pointer disabled:cursor-wait whitespace-nowrap shrink-0"
          >
            {isLocating ? (
              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{isLocating ? 'Locating...' : 'Use my location'}</span>
          </button>
        )}
      </div>

      <div className="relative flex items-center bg-white border border-slate-200 rounded-lg hover:border-slate-300 focus-within:ring-2 focus-within:ring-teal-700/30 focus-within:border-teal-700 transition-colors min-h-[48px]">
        <MapPin
          className={`w-4 h-4 ml-3.5 shrink-0 ${
            selectedStop ? 'text-teal-700' : 'text-slate-400'
          }`}
          aria-hidden="true"
        />

        <div className="flex-1 min-w-0 px-2.5 py-1.5">
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={`${id}-listbox`}
            value={textValue}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onTextChange(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full text-sm font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal bg-transparent focus:outline-none"
          />
          {selectedStop && (
            <div className="text-[11px] text-slate-500 truncate leading-tight">
              {matchedPlaceNote
                ? `Boards at ${selectedStop.name} · ${selectedStop.district}`
                : `${selectedStop.district} · ${selectedStop.region}`}
            </div>
          )}
        </div>

        <div className="flex items-center pr-2 gap-0.5 shrink-0">
          {googleLoading && shouldQueryGoogle && (
            <Loader2
              className="w-3.5 h-3.5 text-teal-700 animate-spin mr-1"
              aria-hidden="true"
            />
          )}
          {textValue && (
            <button
              type="button"
              onClick={() => {
                googleResetRef.current?.();
                onTextChange('');
                setOpen(true);
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              aria-label={`Clear ${label}`}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen((prev) => !prev);
              inputRef.current?.focus();
            }}
            aria-label={`Toggle ${label} suggestions`}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
        >
          <div className="max-h-80 overflow-y-auto">
            {visibleStops.length > 0 && (
              <div>
                <div className="px-3.5 py-1.5 bg-slate-50 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Bus stops with timetable ({totalMatches})
                </div>
                <div className="divide-y divide-slate-100">
                  {visibleStops.map((stop, idx) => {
                    const isSelected = stop.id === value && !matchedPlaceNote;
                    const isHighlighted = idx === activeIndex;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectLocal(stop)}
                        className={`w-full px-3.5 py-2.5 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-teal-50/70 text-teal-950'
                            : isHighlighted
                              ? 'bg-slate-100 text-slate-950'
                              : 'hover:bg-slate-50 text-slate-900'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">
                            {stop.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {stop.district} · {stop.region}
                            {stop.isHub ? ' · Major interchange' : ''}
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-xs font-medium text-teal-700 shrink-0 mt-0.5">
                            Selected
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mapsEnabled && (
              <GooglePlacesSuggestions
                query={textValue}
                enabled={shouldQueryGoogle}
                stops={stops}
                excludeId={excludeId}
                activeOffset={visibleStops.length}
                activeIndex={activeIndex}
                visibleStopsCount={visibleStops.length}
                onLoadingChange={setGoogleLoading}
                onCountChange={setGoogleCount}
                onSelectResolved={handleSelectFromGoogle}
                registerEnterHandler={registerEnterHandler}
                registerResetHandler={registerResetHandler}
              />
            )}

            {visibleStops.length === 0 && !shouldQueryGoogle && (
              <div className="px-4 py-4 text-sm text-slate-600 space-y-1.5">
                <div className="flex items-center gap-2 font-medium text-slate-900">
                  <Search className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>No exact bus stop named "{textValue}"</span>
                </div>
                <p className="text-xs text-slate-500">
                  {mapsEnabled
                    ? 'Keep typing at least 2 letters to search villages across Telangana with Google Maps.'
                    : 'Try typing your nearest mandal or district town name.'}
                </p>
              </div>
            )}
          </div>

          {totalMatches > MAX_DROPDOWN_ITEMS && (
            <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
              Showing {MAX_DROPDOWN_ITEMS} of {totalMatches.toLocaleString()}{' '}
              timetable stops — keep typing your village or mandal
            </div>
          )}
        </div>
      )}
    </div>
  );
};
