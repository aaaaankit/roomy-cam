self.addEventListener("push", (event) => {
  event.waitUntil(
    fetch("/api/compliment-reminder")
      .then((res) => res.json())
      .then((data) =>
        self.registration.showNotification("Roomy Cam", {
          body: data.text || "You're wonderful.",
          tag: "compliment",
          renotify: true
        })
      )
      .catch(() =>
        self.registration.showNotification("Roomy Cam", {
          body: "You're wonderful."
        })
      )
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow("/"));
});
