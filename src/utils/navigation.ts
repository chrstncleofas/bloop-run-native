interface SimpleRouter {
  canGoBack: () => boolean;
  back: () => void;
  replace: (href: '/') => void;
}

export function safeBack(router: SimpleRouter): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}
