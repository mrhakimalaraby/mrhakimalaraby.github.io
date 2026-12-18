// عامل الخلفية لصفحات الطلاب: وظيفته الوحيدة إشعار «ردّ الأستاذ على سؤالك» للطالب اللي فعّله من صفحة «اسأل الأستاذ».
// مفيش fetch هنا، فهو لا يخزّن صفحات ولا يأثر على سرعة الموقع. لوحة التحكم لها عامل خاص بنطاق /admin.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "ردّ الأستاذ على سؤالك", {
      body: data.body || "",
      icon: "/icon.png",
      dir: "rtl",
      lang: "ar",
      tag: "hakim-reply",
      renotify: true,
      data: { url: data.url || "/ask#mine" },
    }),
  );
});

// الضغط على الإشعار بيفتح «اسأل الأستاذ» عند «أسئلتي» (في نافذة الموقع المفتوحة لو فيه).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/ask#mine", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(self.location.origin) && !c.url.startsWith(self.location.origin + "/admin"));
      if (open) return open.focus().then((c) => (c && c.navigate ? c.navigate(url).catch(() => {}) : null));
      return self.clients.openWindow(url);
    }),
  );
});
