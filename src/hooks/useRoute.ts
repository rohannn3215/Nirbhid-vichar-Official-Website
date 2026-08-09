import { useEffect, useState } from 'react';
import { parsePathOrHash } from '../lib/router';
import type { Route } from '../lib/router';

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parsePathOrHash(window.location.pathname, window.location.hash)
  );

  useEffect(() => {
    const handleRouteChange = () => {
      setRoute(parsePathOrHash(window.location.pathname, window.location.hash));
    };

    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('appnavigation', handleRouteChange);

    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('appnavigation', handleRouteChange);
    };
  }, []);

  return route;
}
