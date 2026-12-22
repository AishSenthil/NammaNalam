/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "b8461798889a97d84ae4fa0520dd7e96"
  }, {
    "url": "pwa-512x512.png",
    "revision": "bf7b75fafa917f95f729ff227951396b"
  }, {
    "url": "pwa-192x192.png",
    "revision": "17feb1e2551d8fc624bd165228f7958b"
  }, {
    "url": "index.html",
    "revision": "1d16c604fd6172628075b5e3b676cd6c"
  }, {
    "url": "icon.svg",
    "revision": "08b693d258ebf1f4e5ecd2a2a7a4a6e0"
  }, {
    "url": "icon-maskable.svg",
    "revision": "8318ab017227441a1e5d224fae1a0c97"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "57a99b1fd9c3bfc6b1cc3f5fc518df82"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/purify.es-BKhw-OoW.js",
    "revision": null
  }, {
    "url": "assets/index.es-BnhYitFj.js",
    "revision": null
  }, {
    "url": "assets/index-iNenZvmZ.js",
    "revision": null
  }, {
    "url": "assets/index-BVDznjo-.css",
    "revision": null
  }, {
    "url": "assets/html2canvas-BAjaSNhY.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_d56dbc2a.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_669a57d8.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_62c9e0b0.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_1d6a5aec.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "57a99b1fd9c3bfc6b1cc3f5fc518df82"
  }, {
    "url": "icon.svg",
    "revision": "08b693d258ebf1f4e5ecd2a2a7a4a6e0"
  }, {
    "url": "pwa-192x192.png",
    "revision": "17feb1e2551d8fc624bd165228f7958b"
  }, {
    "url": "pwa-512x512.png",
    "revision": "bf7b75fafa917f95f729ff227951396b"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "b8461798889a97d84ae4fa0520dd7e96"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f98b05a69b8482c15e9a2891a2fea4c1"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
