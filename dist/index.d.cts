import * as React from 'react';

interface BaseCursorProps {
    /**
     * How much the cursor trails behind the mouse (0-50)
     * 0 follows the mouse exactly, 50 is the slowest
     * @default varies by type (one 30, two 40, three 35, four 20, five 30, six 25)
     */
    delay?: number;
    /**
     * Blend the cursor with the page so it stays visible on light and dark backgrounds
     * @default true
     */
    useMixBlendDifference?: boolean;
    /**
     * Scale when hovering links, buttons and inputs (1 = no change, 0.5 = half, 2 = double)
     * @default varies by type (one 1.9, two 1.45, four 1.9, others 1)
     */
    scaleOnHover?: number;
    /**
     * Cursor size in px
     * @default varies by type (one 50, three 40, five 30)
     */
    size?: number;
    clickEffect?: "pulse" | "ripple" | "fade";
    /** @default "white" */
    clickEffectColor?: string;
    /**
     * Click effect size in px
     * @default 30
     */
    clickEffectSize?: number;
    /**
     * Click effect duration in ms
     * @default 300
     */
    clickEffectDuration?: number;
    /**
     * Pull the cursor towards elements with the magnet class
     * @default false
     */
    magnetEffect?: boolean;
    /**
     * How hard the magnet pulls, roughly in px (capped at 60)
     * @default 20
     */
    magnetStrength?: number;
    /**
     * Distance in px where the magnet starts pulling
     * @default 100
     */
    magnetRange?: number;
    /** @default "cursor-magnet" */
    magnetClassName?: string;
    /** @default "attract" */
    magnetType?: "attract" | "repel";
    /**
     * Override the cursor opacity (0-1). When provided, this takes precedence over internal opacity logic.
     * Useful for custom fade in/out animations.
     */
    overrideOpacity?: number;
}
interface CursorOneProps extends BaseCursorProps {
    type: "one";
    /** @default "white" */
    bgColor?: string;
}
interface CursorTwoProps extends BaseCursorProps {
    type: "two";
    /**
     * Dot size in px
     * @default 10
     */
    sizeDot?: number;
    /**
     * Outline size in px
     * @default 40
     */
    sizeOutline?: number;
    /** @default "white" */
    bgColorDot?: string;
    /** @default "white" */
    bgColorOutline?: string;
}
interface CursorThreeProps extends BaseCursorProps {
    type: "three";
    /** @default "white" */
    bgColor?: string;
}
interface CursorFourProps extends BaseCursorProps {
    type: "four";
    /** @default "white" */
    lineColor?: string;
    /**
     * Crosshair line thickness in px
     * @default 2
     */
    lineThickness?: number;
    /**
     * Crosshair line length in px
     * @default 30
     */
    lineLength?: number;
    /**
     * Keep the crosshair spinning
     * @default false
     */
    rotateAnimation?: boolean;
    /**
     * Tilt towards the direction the mouse moves
     * @default true
     */
    tiltEffect?: boolean;
    /**
     * Tilt amount in percent (0-100)
     * @default 20
     */
    tiltIntensity?: number;
    /**
     * Turn into an x when hovering links and buttons
     * @default true
     */
    hoverTransform?: boolean;
}
interface CursorFiveProps extends BaseCursorProps {
    type: "five";
    /** @default "white" */
    bgColor?: string;
    /**
     * Show the image from data-cursor-image when hovering an element
     * @default false
     */
    showImages?: boolean;
    /**
     * Image preview size in px
     * @default 300
     */
    imageSize?: number;
    /**
     * Image fade in/out duration in ms
     * @default 300
     */
    imageFadeDuration?: number;
    /**
     * Enable text hover effect on elements with data-cursor-image
     * When enabled, ensures text elements appear above the image preview (higher z-index)
     * Users can style [data-cursor-image]:hover in their CSS for custom hover effects
     * @default false
     */
    enableTextHoverEffect?: boolean;
    /**
     * How much the image trails behind the cursor (0-50), same scale as delay
     * @default 45
     */
    imageFollowDelay?: number;
    /**
     * Horizontal image offset from the cursor in px, positive moves it right
     * @default 0
     */
    imageOffsetX?: number;
    /**
     * Vertical image offset from the cursor in px, positive moves it down
     * @default 0
     */
    imageOffsetY?: number;
}
interface CursorSixProps extends BaseCursorProps {
    type: "six";
    /**
     * Circle size in px when not morphed
     * @default 20
     */
    baseSize?: number;
    /** @default "white" */
    bgColor?: string;
    /**
     * Morph animation duration in ms
     * @default 200
     */
    morphDuration?: number;
}
type CustomCursorProps = CursorOneProps | CursorTwoProps | CursorThreeProps | CursorFourProps | CursorFiveProps | CursorSixProps;

declare const CustomCursor: React.FC<CustomCursorProps>;

export { CustomCursor };
export type { CustomCursorProps };
