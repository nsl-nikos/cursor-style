import * as React from "react";
import type { ScaleOnHoverRange, DelayRange, SizeRange, LineThicknessRange, LineLengthRange, TiltIntensityRange, ImageSizeRange, ImageFadeDurationRange, BaseSizeRange, MorphDurationRange, MagnetRangeValue, MagnetStrengthValue, ClickEffectDurationRange, ClickEffectSizeRange } from "../types/ranges";
interface BaseCursorProps {
    /**
     * Cursor smoothing delay (range: 0-50)
     * Higher values create more lag/trailing effect
     * @default varies by type (one 30, two 40, three 35, four 20, five 30, six 25)
     */
    delay?: DelayRange;
    useMixBlendDifference?: boolean;
    /**
     * Scale multiplier applied when hovering over elements (range: -10 to +10)
     * - Negative values (e.g., -5) shrink the cursor
     * - Positive values (e.g., 5) enlarge the cursor
     * - 0 means no scale change on hover
     * @default varies by type (one 1, two 0.5, four 1, others 0)
     */
    scaleOnHover?: ScaleOnHoverRange;
    /**
     * Base cursor size (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 5 becomes 50px)
     * @default varies by type (one 5, three 4, five 3)
     */
    size?: SizeRange;
    clickEffect?: "pulse" | "ripple" | "fade";
    clickEffectColor?: string;
    /**
     * Click effect size multiplier (range: 0-100)
     * Note: Value is multiplied by 10 internally
     * @default 1.5
     */
    clickEffectSize?: ClickEffectSizeRange;
    /**
     * Click effect animation duration (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 30 becomes 300ms)
     * @default 30
     */
    clickEffectDuration?: ClickEffectDurationRange;
    magnetEffect?: boolean;
    /**
     * Magnet effect strength (range: 0-50)
     * Note: Value is multiplied by 10 internally
     * @default 2
     */
    magnetStrength?: MagnetStrengthValue;
    /**
     * Magnet effect range in pixels (range: 0-50)
     * Note: Value is multiplied by 10 internally (e.g., 10 becomes 100px)
     * @default 10
     */
    magnetRange?: MagnetRangeValue;
    magnetClassName?: string;
    magnetType?: "attract" | "repel";
    /**
     * Override the cursor opacity (0-1). When provided, this takes precedence over internal opacity logic.
     * Useful for custom fade in/out animations.
     */
    overrideOpacity?: number;
}
interface CursorOneProps extends BaseCursorProps {
    type: "one";
    bgColor?: string;
}
interface CursorTwoProps extends BaseCursorProps {
    type: "two";
    /**
     * Dot cursor size (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 1 becomes 10px)
     * @default 1
     */
    sizeDot?: SizeRange;
    /**
     * Outline cursor size (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 4 becomes 40px)
     * @default 4
     */
    sizeOutline?: SizeRange;
    bgColorDot?: string;
    bgColorOutline?: string;
}
interface CursorThreeProps extends BaseCursorProps {
    type: "three";
    bgColor?: string;
}
interface CursorFourProps extends BaseCursorProps {
    type: "four";
    lineColor?: string;
    /**
     * Crosshair line thickness in pixels (range: 0-50)
     * @default 2
     */
    lineThickness?: LineThicknessRange;
    /**
     * Crosshair line length in pixels (range: 0-100)
     * @default 30
     */
    lineLength?: LineLengthRange;
    rotateAnimation?: boolean;
    tiltEffect?: boolean;
    /**
     * Tilt effect intensity as percentage (range: 0-100)
     * @default 20
     */
    tiltIntensity?: TiltIntensityRange;
    hoverTransform?: boolean;
}
interface CursorFiveProps extends BaseCursorProps {
    type: "five";
    bgColor?: string;
    showImages?: boolean;
    /**
     * Image preview size (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 30 becomes 300px)
     * @default 30
     */
    imageSize?: ImageSizeRange;
    /**
     * Image fade animation duration (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 30 becomes 300ms)
     * @default 30
     */
    imageFadeDuration?: ImageFadeDurationRange;
    /**
     * Enable text hover effect on elements with data-cursor-image
     * When enabled, ensures text elements appear above the image preview (higher z-index)
     * Users can style [data-cursor-image]:hover in their CSS for custom hover effects
     * @default false
     */
    enableTextHoverEffect?: boolean;
    /**
     * Delay for image following cursor movement in milliseconds (range: 0-50)
     * Creates a smooth, floating effect where image lags behind cursor
     * @default 15
     */
    imageFollowDelay?: DelayRange;
    /**
     * Horizontal offset of image from cursor position (range: -10 to 10)
     * Positive values move image to the right, negative to the left
     * Note: Value is multiplied by 10 internally (e.g., 5 becomes 50px, -2 becomes -20px)
     * @default 0
     */
    imageOffsetX?: ScaleOnHoverRange;
    /**
     * Vertical offset of image from cursor position (range: -10 to 10)
     * Positive values move image down, negative moves up
     * Note: Value is multiplied by 10 internally (e.g., 5 becomes 50px, -2 becomes -20px)
     * @default 0
     */
    imageOffsetY?: ScaleOnHoverRange;
}
interface CursorSixProps extends BaseCursorProps {
    type: "six";
    /**
     * Base cursor size (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 2 becomes 20px)
     * @default 2
     */
    baseSize?: BaseSizeRange;
    bgColor?: string;
    /**
     * Morph animation duration (range: 0-100)
     * Note: Value is multiplied by 10 internally (e.g., 20 becomes 200ms)
     * @default 20
     */
    morphDuration?: MorphDurationRange;
}
type CustomCursorProps = CursorOneProps | CursorTwoProps | CursorThreeProps | CursorFourProps | CursorFiveProps | CursorSixProps;
export declare const CustomCursor: React.FC<CustomCursorProps>;
export default CustomCursor;
