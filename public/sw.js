const SHARE_CACHE_NAME = "droply-share-target-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === "POST" && url.pathname === "/share-target") {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const cache = await caches.open(SHARE_CACHE_NAME);

          const files = formData.getAll("shared_files");
          const title = formData.get("title") || "";
          const text = formData.get("text") || "";
          const sharedUrl = formData.get("url") || "";

          const manifest = {
            text: [title, text, sharedUrl].filter(Boolean).join("\n").trim(),
            fileNames: [],
          };

          let index = 0;
          for (const item of files) {
            if (item instanceof File && item.size > 0) {
              const key = `/__shared_file_${index++}`;
              manifest.fileNames.push({
                key,
                name: item.name,
                type: item.type || "application/octet-stream",
              });
              await cache.put(
                key,
                new Response(item, {
                  headers: { "Content-Type": item.type || "application/octet-stream" },
                })
              );
            }
          }

          await cache.put(
            "/__shared_manifest.json",
            new Response(JSON.stringify(manifest), {
              headers: { "Content-Type": "application/json" },
            })
          );

          return Response.redirect("/?shared=1", 303);
        } catch (err) {
          return Response.redirect("/", 303);
        }
      })()
    );
  }
});