import React, { useEffect, useRef, useState } from 'react';

/**
 * ============================================================================
 * REVEAL COMPONENT (Beginner-Friendly Scroll Animations)
 * ============================================================================
 * This component automatically watches when an element enters the browser
 * viewport as the user scrolls, and triggers a smooth, soothing CSS transition.
 *
 * Supported Variants:
 * - 'fade-up': Elements rise upward softly from below (standard entrance)
 * - 'fade-down': Elements glide gently downward from above (badges, top tags)
 * - 'fade-left': Slides in smoothly from the left (titles, metadata)
 * - 'fade-right': Slides in smoothly from the right (action buttons, links)
 * - 'blur-in': Starts softly blurred and sharpens into crisp focus (cinematic statements)
 * - 'zoom-in': Gently scales up from 90% to 100% (cards, pillars, icons)
 */

export type RevealVariant =
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'blur-in'
  | 'zoom-in';

interface RevealProps {
  /** The content or HTML elements to animate */
  children: React.ReactNode;
  /** Transition animation style */
  variant?: RevealVariant;
  /** Delay in milliseconds before animating (e.g. 100, 200 for staggered cascading) */
  delay?: number;
  /** Duration of animation in milliseconds (defaults to 750ms for a soothing feel) */
  duration?: number;
  /** Additional Tailwind or layout classes */
  className?: string;
  /** Percentage of element visible before trigger (0.15 = 15%) */
  threshold?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 750,
  className = '',
  threshold = 0.15,
}) => {
  // State: whether the element is visible on screen
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // IntersectionObserver watches scroll position natively with zero lag
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once revealed, unobserve so it stays visible without flickering
          if (elementRef.current) {
            observer.unobserve(elementRef.current);
          }
        }
      },
      {
        threshold,
        // Trigger slightly before center of screen for natural arrival
        rootMargin: '0px 0px -40px 0px',
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  // Compute inline transition styles dynamically
  const getStyles = (): React.CSSProperties => {
    // Ultra-smooth deceleration curve (Apple / Linear style)
    const baseTransition: React.CSSProperties = {
      transitionProperty: 'opacity, transform, filter',
      transitionDuration: `${duration}ms`,
      transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      transitionDelay: `${delay}ms`,
      willChange: 'opacity, transform, filter',
    };

    // When element is in view: full opacity, original scale and position, crisp focus
    if (isVisible) {
      return {
        ...baseTransition,
        opacity: 1,
        transform: 'translate3d(0, 0, 0) scale(1)',
        filter: 'blur(0px)',
      };
    }

    // Initial hidden states for each transition type
    switch (variant) {
      case 'fade-up':
        return {
          ...baseTransition,
          opacity: 0,
          transform: 'translate3d(0, 32px, 0)',
        };
      case 'fade-down':
        return {
          ...baseTransition,
          opacity: 0,
          transform: 'translate3d(0, -28px, 0)',
        };
      case 'fade-left':
        return {
          ...baseTransition,
          opacity: 0,
          transform: 'translate3d(-36px, 0, 0)',
        };
      case 'fade-right':
        return {
          ...baseTransition,
          opacity: 0,
          transform: 'translate3d(36px, 0, 0)',
        };
      case 'blur-in':
        return {
          ...baseTransition,
          opacity: 0,
          filter: 'blur(12px)',
          transform: 'scale(0.96)',
        };
      case 'zoom-in':
        return {
          ...baseTransition,
          opacity: 0,
          transform: 'scale(0.90)',
        };
      default:
        return {
          ...baseTransition,
          opacity: 0,
        };
    }
  };

  return (
    <div ref={elementRef} style={getStyles()} className={className}>
      {children}
    </div>
  );
};
