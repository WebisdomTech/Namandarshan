import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export const MetaPixelTracker = () => {
    const location = useLocation();
    const firstLoad = useRef(true);

    useEffect(() => {
        // Skip the very first load since the base Pixel code in index.html already fires PageView
        if (firstLoad.current) {
            firstLoad.current = false;
            return;
        }

        if (typeof window !== 'undefined' && (window as any).fbq) {
            (window as any).fbq('track', 'PageView');
        }
    }, [location]);

    return null;
};

export default MetaPixelTracker;
