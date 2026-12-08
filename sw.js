self.addEventListener("push", (event) => {
  event.waitUntil(
    fetch("/api/water-reminder")
      .then((res) => res.json())
      .then((data) =>
        self.registration.showNotification("Roomy Cam", {
          body: data.text || "Time to drink some water!",
          tag: "water-reminder",
          renotify: true
        })
      )
      .catch(() =>
        self.registration.showNotification("Roomy Cam", {
          body: "Quick reminder to go drink some water!"
        })
      )
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("/"));
});
