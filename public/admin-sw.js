/* Nuul admin — push notifications only (no caching, no fetch handling). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Nuul admin", body: event.data ? event.data.text() : "" };
  }
  const url = data.url || "/admin/inbox";
  event.waitUntil(
    self.registration.showNotification(data.title || "Шинэ хүсэлт", {
      body: data.body || "",
      icon: "/admin-icon-192.png",
      badge: "/admin-badge-96.png",
      tag: data.tag || url,
      renotify: true,
      data: { url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin/inbox";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes("/admin") && "focus" in client) {
          if ("navigate" in client) client.navigate(url).catch(() => undefined);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
