import { ReactNode, useId, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import colors from '../../../../shared/colors';
import { HEADER_MAX_HEIGHT } from '../../../../shared/Header';
import { LocalTooltip, PortaledTooltip, Icon, Theme, IconSymbol } from './styledComponents';
import { TooltipState } from './types';

interface Props {
  tooltipContent?: ReactNode;
  theme?: Theme;
  color?: string;
  portaled?: boolean;
  children?: ReactNode;
}

const labels = { help: 'Help', info: 'Information', error: 'Error' };

export default function InfoIcon({
  tooltipContent,
  theme = 'help',
  color = colors.infoIcon,
  portaled = false,
  children,
}: Props) {
  const [tooltipState, setTooltipState] = useState<TooltipState>({
    isOpen: false,
    shouldOpenUpward: false,
    shouldOpenLeft: false,
    positions: {},
  });

  const iconRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipId = useId();
  const symbol = children || (theme === 'error' ? '!' : theme === 'info' ? 'i' : '?');

  const closeTooltip = (nextFocus: EventTarget | null = null) => {
    // Keep the tooltip open while its trigger or a Learn more link has focus.
    if (
      nextFocus instanceof Node &&
      (iconRef.current?.contains(nextFocus) ||
        document.getElementById(tooltipId)?.contains(nextFocus))
    ) {
      return;
    }
    if (tooltipContent) setTooltipState((prev) => ({ ...prev, isOpen: false }));
  };

  const openTooltip = () => {
    if (tooltipContent)
      setTooltipState((prev) =>
        prev.isOpen ? prev : { ...prev, isOpen: true, ...getTooltipLocation(iconRef) },
      );
  };

  return (
    <Icon
      $theme={theme}
      $color={color}
      ref={iconRef}
      onFocus={openTooltip}
      onBlur={(e) => closeTooltip(e.relatedTarget)}
      onKeyUp={(e) => {
        if (e.key === 'Escape' && tooltipState.isOpen) {
          e.stopPropagation();
          triggerRef.current?.focus();
          closeTooltip();
        }
      }}
      onMouseEnter={openTooltip}
      onMouseLeave={() => closeTooltip(document.activeElement)}
      onClick={(e) => {
        if (tooltipContent) e.stopPropagation();
      }}
      onTouchStart={(e) => {
        if (tooltipContent) e.stopPropagation();
        openTooltip();
      }}
    >
      {tooltipContent ? (
        <IconSymbol
          ref={triggerRef}
          type="button"
          aria-label={labels[theme]}
          aria-describedby={tooltipState.isOpen ? tooltipId : undefined}
          onClick={openTooltip}
        >
          {symbol}
        </IconSymbol>
      ) : (
        <IconSymbol as="span" aria-hidden="true">
          {symbol}
        </IconSymbol>
      )}

      {tooltipState.isOpen &&
        tooltipContent &&
        (portaled ? (
          ReactDOM.createPortal(
            <PortaledTooltip id={tooltipId} $tooltipState={tooltipState}>
              {tooltipContent}
            </PortaledTooltip>,
            document.body,
          )
        ) : (
          <LocalTooltip id={tooltipId} $tooltipState={tooltipState}>
            {tooltipContent}
          </LocalTooltip>
        ))}
    </Icon>
  );
}

function getTooltipLocation(
  iconRef: React.RefObject<HTMLDivElement | null>,
): Omit<TooltipState, 'isOpen'> {
  const {
    left: iconLeft,
    right: iconRight,
    top: iconTop,
    bottom: iconBottom,
  } = iconRef.current?.getBoundingClientRect() || {};

  const topAvailable = (iconTop || 0) - HEADER_MAX_HEIGHT;
  const bottomAvailable = window.innerHeight - (iconBottom || 0);
  const leftAvailable = iconLeft || 0;
  const rightAvailable = window.innerWidth - (iconRight || 0);

  return {
    shouldOpenUpward: topAvailable > bottomAvailable,
    shouldOpenLeft: leftAvailable > rightAvailable,
    positions: { top: iconBottom, bottom: iconTop, left: iconRight, right: iconLeft },
  };
}
