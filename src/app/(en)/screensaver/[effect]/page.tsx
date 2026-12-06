import { screensaverRoute } from "@/components/pages/ScreensaverPage";

// /screensaver/<effect>/. The hub, /screensaver/ itself, is the [tool] route: this folder
// has no page of its own, so it only claims the two-segment paths.
export const dynamicParams = false;
export const generateStaticParams = screensaverRoute.generateStaticParams;
export const generateMetadata = screensaverRoute.generateMetadata;
export default screensaverRoute.Page;
